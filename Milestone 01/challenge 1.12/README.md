# AI Chatbot

## What I Built

A minimal but fully functional AI chatbot with a vanilla JavaScript frontend and a Node.js/Express backend. The frontend maintains the complete conversation history, sends it to the backend, and displays the assistant’s response. The backend validates the request, calls the AI provider, and returns only the assistant response to the browser.

## API and Model

**API:** OpenRouter Chat Completions API  
**Model:** `openai/gpt-4o-mini`  

**Why the API call is made from the backend:** An API key embedded in frontend JavaScript can be read by anyone through browser DevTools, page source, or the Network panel and then used to make unauthorized requests against the account. The browser therefore calls only the application’s `/chat` route, while the backend reads `OPENROUTER_API_KEY` from its server-side environment and keeps the secret out of the frontend.

**Fallback provider:** Google Gemini API. To switch providers, change the request base URL to `https://generativelanguage.googleapis.com/v1beta/openai/` and replace the model name with a Gemini model such as `gemini-1.5-flash`. The request structure and frontend-to-backend flow remain the same.

## Conversation Context

The browser stores messages as `{ role, content }` objects. On every request it sends the full array, including earlier user and assistant messages. After a successful response, the assistant message is appended to that array so that later questions retain the context of the current session.

## Security

The OpenRouter key is read only from `process.env.OPENROUTER_API_KEY` in `backend/server.js`. A local `backend/.env` file may contain the real key, but `.env` is ignored by Git and must never be committed. The committed `backend/.env.example` contains placeholders only.

## Architecture

```text
User → frontend/index.html → POST /chat → backend/server.js → OpenRouter
                                             ↑
                                  OPENROUTER_API_KEY in .env
```

The Express server also serves the `frontend/` directory, so the application can be deployed as a single web service. When `frontend/index.html` is opened directly from disk, the browser uses `http://localhost:3000`; when served by Express, it automatically uses the current origin.

## Running Locally

```bash
cd "Milestone 01/challenge 1.12/backend"
npm install
cp .env.example .env
# Add your real OPENROUTER_API_KEY to .env
npm start
```

Then open [http://localhost:3000](http://localhost:3000). To test conversation context, ask “What is JavaScript?” and then ask “Can you give me an example of that?” The second answer should understand what “that” refers to.

## Live Deployment

**Frontend URL:** The Express service serves the frontend and backend together after deployment.  
**Backend URL:** The same service exposes `/health` and `/chat`.  

The deployment host still needs to be connected and supplied with `OPENROUTER_API_KEY`; no secret is included in this repository.

## Project Files

| File | Purpose |
| --- | --- |
| `backend/server.js` | Express server, `/health` endpoint, secure `/chat` route, and static frontend serving. |
| `backend/.env.example` | Placeholder environment variables for local and hosted configuration. |
| `frontend/index.html` | Chat interface markup. |
| `frontend/script.js` | Conversation state, backend request, rendering, and error handling. |
| `frontend/style.css` | Dark-theme chat interface styling. |

## Submission

1. GitHub pull request URL: [Public pull request #1](https://github.com/YAMINI072/Project-Engineering-AI-Chatbot/pull/1)
2. Google Drive video URL: [AI Chatbot Challenge #7 demonstration](https://drive.google.com/file/d/1ox9rqJwLmaxhUZ_9Akab3vs7OvKHo_RZ/view?usp=sharing)

The public repository is available at [YAMINI072/Project-Engineering-AI-Chatbot](https://github.com/YAMINI072/Project-Engineering-AI-Chatbot).
