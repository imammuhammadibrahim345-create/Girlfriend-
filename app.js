const $ = id => document.getElementById(id);
const messages = $("messages"), promptBox = $("prompt");
let history = [];
let busy = false;

function toast(s){const t=$("toast");t.textContent=s;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300)}
function showPanel(name){
  ["chat","memory","instructions"].forEach(p=>$(p+"Panel").classList.toggle("hidden",p!==name));
  document.querySelectorAll(".side-item").forEach(b=>b.classList.toggle("active",b.dataset.panel===name));
  $("pageTitle").textContent=name==="chat"?"Talk to MY AI":name==="memory"?"My memory":"My instructions";
  $("sidebar")?.classList.remove("open");
}
document.querySelectorAll(".side-item").forEach(b=>b.addEventListener("click",()=>showPanel(b.dataset.panel)));
$("menuToggle").onclick=()=>document.querySelector(".sidebar").classList.toggle("open");
$("settingsBtn").onclick=()=>showPanel("instructions");
$("newChat").onclick=()=>{history=[];messages.innerHTML="";$("welcome").classList.remove("hidden");showPanel("chat")};

const memoryKey="myai_memory_v1", instructionKey="myai_instructions_v1";
$("memoryText").value=localStorage.getItem(memoryKey)||"";
$("instructionsText").value=localStorage.getItem(instructionKey)||"Be warm, friendly, honest, patient and practical. Explain difficult topics step by step. Use the language I ask for. Never claim you completed an action unless you actually did. Ask before sensitive or irreversible actions.";
$("saveMemory").onclick=()=>{localStorage.setItem(memoryKey,$("memoryText").value);$("memoryStatus").textContent="Saved on this device.";toast("Memory saved")};
$("clearMemory").onclick=()=>{localStorage.removeItem(memoryKey);$("memoryText").value="";$("memoryStatus").textContent="Memory cleared from this browser.";toast("Memory cleared")};
$("saveInstructions").onclick=()=>{localStorage.setItem(instructionKey,$("instructionsText").value);$("instructionsStatus").textContent="Instructions saved on this device.";toast("Instructions saved")};

function addMessage(role,text){
  $("welcome").classList.add("hidden");
  const wrap=document.createElement("div");wrap.className="message "+role;
  const inner=document.createElement("div");
  const who=document.createElement("div");who.className="who";who.textContent=role==="user"?"YOU":"MY AI";
  const bubble=document.createElement("div");bubble.className="bubble";bubble.textContent=text;
  inner.append(who,bubble);wrap.append(inner);messages.append(wrap);messages.scrollTop=messages.scrollHeight;return bubble;
}
async function send(text){
  text=(text||"").trim();if(!text||busy)return;
  busy=true;$("sendBtn").disabled=true;promptBox.value="";
  addMessage("user",text);
  const waiting=addMessage("assistant","Thinking…");
  const memory=localStorage.getItem(memoryKey)||"";
  const instructions=localStorage.getItem(instructionKey)||"";
  try{
    const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:text,history:history.slice(-16),memory,instructions})});
    const data=await r.json();
    if(!r.ok)throw new Error(data.detail||"The AI service could not respond.");
    waiting.textContent=data.reply;
    history.push({role:"user",content:text},{role:"assistant",content:data.reply});
  }catch(e){waiting.textContent="I couldn't connect to my AI brain yet. "+e.message+" Check that the Python server is running and the API key is configured."}
  finally{busy=false;$("sendBtn").disabled=false;messages.scrollTop=messages.scrollHeight}
}
$("sendBtn").onclick=()=>send(promptBox.value);
promptBox.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send(promptBox.value)}});
document.querySelectorAll(".suggestion").forEach(b=>b.onclick=()=>send(b.textContent));

let recognition=null, listening=false;
$("voiceBtn").onclick=()=>{
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){toast("Voice input is not supported in this browser. Try Chrome.");return}
  if(listening){recognition?.stop();return}
  recognition=new SR();recognition.lang="en-US";recognition.interimResults=false;
  recognition.onstart=()=>{listening=true;$("voiceBtn").textContent="⏹"};
  recognition.onend=()=>{listening=false;$("voiceBtn").textContent="🎙"};
  recognition.onerror=()=>toast("Microphone unavailable or permission denied.");
  recognition.onresult=e=>{promptBox.value=e.results[0][0].transcript;send(promptBox.value)};
  recognition.start();
};

// Speak MY AI's replies using a locally available browser voice.
// Voice names and language coverage depend on the phone/browser.
if("speechSynthesis" in window){
  const originalAdd=addMessage;
  // Add a small speak control to assistant replies.
  const observer=new MutationObserver(records=>records.forEach(rec=>rec.addedNodes.forEach(node=>{
    if(node.nodeType===1 && node.classList.contains("message") && node.classList.contains("assistant")){
      const b=node.querySelector(".bubble");if(!b)return;
      const btn=document.createElement("button");btn.className="tool-btn";btn.style.marginTop="7px";btn.style.fontSize="10px";btn.textContent="▶ Speak";
      btn.onclick=()=>{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(b.textContent);u.lang=navigator.language||"en-US";const vs=speechSynthesis.getVoices();const female=vs.find(v=>/female|zira|samantha|victoria|karen|moira/i.test(v.name));if(female)u.voice=female;speechSynthesis.speak(u)};
      node.querySelector("div").append(btn);
    }
  })));
  observer.observe(messages,{childList:true});
}
