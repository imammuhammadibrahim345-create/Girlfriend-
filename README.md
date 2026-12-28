# MY AI — Personal Female AI Companion (Starter)

A responsive black-and-gold web app with a futuristic digital avatar, chat, editable personal instructions, user-approved memory, browser speech input and speech output, and a Python API backend.

## What is included

- `static/index.html` — app layout
- `static/style.css` — responsive black-and-gold styling
- `static/app.js` — chat UI, browser voice controls, local preferences
- `server.py` — FastAPI backend; keeps the AI API key on the server
- `requirements.txt` — Python packages
- `.env.example` — environment-variable template

## Important limitations

This is a working starter, not a fully autonomous or frontier-level AI. Its intelligence comes from the model configured in the backend. It does not yet have real web search, Python sandbox execution, file editing, website deployment, payment access, or external task tools. Add those as separate, permission-controlled backend integrations.

Memory and instructions in this starter are stored in browser local storage on the current device. They are not encrypted cloud memory and may be lost if browser data is cleared. Do not save passwords, bank PINs, OTPs, or other secrets.

Voice uses browser speech recognition and speech synthesis. Support, language selection, and female-sounding voices depend on the browser and installed voices. The starter uses the browser's default recognition language; change `recognition.lang` in `static/app.js` for another language. For reliable multilingual voice, integrate a dedicated speech API later.

## Run locally

You need Python 3.10 or newer and an internet connection for the AI API.

1. Extract the ZIP.
2. Open the project folder in a terminal.
3. Create a virtual environment (optional but recommended):
   - Windows: `py -m venv .venv` then `.venv\\Scripts\\activate`
   - macOS/Linux: `python3 -m venv .venv` then `source .venv/bin/activate`
4. Install packages: `pip install -r requirements.txt`
5. Copy `.env.example` to `.env`.
6. Put your API key in `.env`:
   `OPENAI_API_KEY=your_real_secret_key`
7. Start the server:
   `uvicorn server:app --host 127.0.0.1 --port 8000`
8. Open `http://127.0.0.1:8000` in your browser.

## Android / Acode notes

Acode is useful for editing the HTML, CSS and JavaScript files. The Python backend must run in a Python environment on your Android device or on a hosted server. Acode alone does not run the backend.

For an Android-only local setup, install a trusted Python environment such as Termux from its official source, then install Python and the requirements. Keep `.env` private and never upload it to GitHub. Alternatively, deploy the Python backend to a secure hosting provider and point the frontend API requests to that backend (update the fetch URL in `static/app.js`).

## GitHub safety

- Upload source files, but never upload `.env`.
- Keep `.env.example` with placeholder text only.
- Add authentication, HTTPS, rate limits, usage limits and per-user data isolation before public deployment.
- Do not expose admin secrets or provider API keys in browser JavaScript.

## Next development milestones

1. Add proper sign-in and secure server-side user accounts.
2. Add persistent, user-controlled server-side memory.
3. Add multilingual speech-to-text and text-to-speech services.
4. Add web search with citations.
5. Add isolated, time-limited Python execution (never execute arbitrary user code on the main web server).
6. Add controlled file workspace and website preview/deployment tools.
7. Add logs, tests, backups, rate limits and monitoring.
