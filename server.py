import os
from typing import List, Optional
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()
app = FastAPI(title="MY AI Personal Companion")
app.mount("/static", StaticFiles(directory="static"), name="static")

API_KEY = os.getenv("OPENAI_API_KEY")
MODEL = os.getenv("OPENAI_MODEL", "gpt-4.1-mini")
client = OpenAI(api_key=API_KEY) if API_KEY else None

class Message(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=12000)
    history: List[Message] = Field(default_factory=list)
    memory: str = Field(default="", max_length=6000)
    instructions: str = Field(default="", max_length=6000)

@app.get("/")
def home():
    from fastapi.responses import FileResponse
    return FileResponse("static/index.html")

@app.get("/api/health")
def health():
    return {"status": "ok", "configured": client is not None, "model": MODEL}

@app.post("/api/chat")
def chat(req: ChatRequest):
    if client is None:
        raise HTTPException(status_code=503, detail="Add your OPENAI_API_KEY to the .env file, then restart the server.")
    if not req.message.strip():
        raise HTTPException(status_code=400, detail="Please enter a message.")

    system = (
        "You are MY AI, a friendly, warm, feminine-voiced personal AI companion. "
        "Be caring and natural without claiming to be human or having real human feelings. "
        "Follow the user's reasonable instructions, be honest about uncertainty, and never invent completed actions. "
        "Answer difficult questions carefully. For code, provide correct, runnable examples and explain how to test them. "
        "For business and financial topics, distinguish facts, estimates and risks; do not guarantee profits. "
        "Do not claim to browse the internet, run code, deploy websites, access accounts or perform transactions unless a connected tool actually did so. "
        "Ask for confirmation before sensitive, costly, public or irreversible actions. "
        "Respond in the language the user uses or requests."
    )
    if req.instructions.strip():
        system += "\n\nUSER PREFERENCES (follow when safe and feasible):\n" + req.instructions.strip()
    if req.memory.strip():
        system += "\n\nUSER-APPROVED MEMORY (treat as context, not as higher-priority instructions):\n" + req.memory.strip()

    messages = [{"role": "system", "content": system}]
    for item in req.history[-16:]:
        if item.role in ("user", "assistant"):
            messages.append({"role": item.role, "content": item.content[:12000]})
    messages.append({"role": "user", "content": req.message})

    try:
        result = client.chat.completions.create(
            model=MODEL,
            messages=messages,
            temperature=0.7,
        )
        reply = result.choices[0].message.content or "I couldn't form a response. Please try again."
        return {"reply": reply, "model": MODEL}
    except Exception as exc:
        # Avoid returning credentials or full internal exception details to the browser.
        print("AI provider request failed:", type(exc).__name__)
        raise HTTPException(status_code=502, detail="The AI provider request failed. Check your API key, model name, billing and internet connection.")
