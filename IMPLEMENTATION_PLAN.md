# Smart Office / Company Assistant — Implementation Plan

**Stack:** Node.js + Express + Vercel AI SDK + Gemini (function calling) + File Search

---

## Overview

| Phase | Description | Deliverables |
|-------|-------------|--------------|
| **1** | Project setup | `package.json`, `.env.example`, folder structure |
| **2** | Tool definitions | `searchWeb`, `getOfficeLocation`, `searchCompanyDocs` |
| **3** | Gemini integration | Tool declarations + execution loop |
| **4** | Chat API | `POST /chat` with streaming |
| **5** | Mock data | `offices.json`, `services.txt`, sample docs |
| **6** | Testing | Test prompts and combined scenarios |

---

## Phase 1 — Project Setup

### 1.1 Create project folder and init

- Create folder: `smart-office-assistant` (or use existing)
- Run: `npm init -y`
- Ensure Node.js LTS (e.g. 18+ or 20+)

### 1.2 Install dependencies

**Core (required):**

```bash
npm install @ai-sdk/google ai dotenv express
```

**Optional (for HTTP + file ops):**

```bash
npm install axios
```

(`fs` is built-in; no install needed.)

### 1.3 Environment variables

- Create `.env` (and add to `.gitignore`):
  - `GOOGLE_GENERATIVE_AI_API_KEY` — Gemini API key
  - `GOOGLE_MAPS_API_KEY` — Maps/Places (when using real APIs)
- Create `.env.example` with same keys (no real values) for reference.

### 1.4 Folder structure (target)

```
smart-office-assistant/
├── .env
├── .env.example
├── .gitignore
├── package.json
├── IMPLEMENTATION_PLAN.md   (this file)
├── server.js                (Express app + /chat)
├── lib/
│   ├── gemini.js            (Gemini + tools wiring)
│   └── tools/
│       ├── searchWeb.js         (Tool 1)
│       ├── getOfficeLocation.js (Tool 2)
│       └── searchCompanyDocs.js (Tool 3)
├── data/                    (Phase 5 — mock data)
│   ├── offices.json
│   ├── services.txt
│   └── (optional) policies sample
└── public/                  (optional — simple chat UI)
    └── index.html
```

---

## Phase 2 — Tool Definitions (Core)

### 2.1 Tool 1 — Google Search (`searchWeb`) (Currently live api is not used)

- **Purpose:** External company/competitor info.
- **Input:** `query` (string).
- **Output:** Array of `{ title, snippet, link }`.
- **Implementation:**  
  - Option A: Google Custom Search JSON API (needs API key + search engine ID).  
  - Option B: Mock implementation that returns fixed sample results for development.
- **File:** `lib/tools/searchWeb.js` — export function + Gemini tool schema (name, description, parameters).

### 2.2 Tool 2 — Maps / Office location (`getOfficeLocation`) (Currently live api is not used)

- **Purpose:** Office locations, distance, directions.
- **Input:** `city` (string) or `location` (e.g. "Whitefield").
- **Output:** `{ address, coordinates, distance?, officeName? }`.
- **Implementation:**  
  - Option A: Google Maps Places API (or Geocoding + Places).  
  - Option B: Dummy office DB from `data/offices.json` (lookup by city/region).
- **File:** `lib/tools/getOfficeLocation.js` — export function + Gemini tool schema.

### 2.3 Tool 3 — File / Doc search (`searchCompanyDocs`)

- **Purpose:** Internal knowledge (services, policies, office info).
- **Input:** `query` (string).
- **Output:** Array of `{ source, snippet }` (e.g. file name + matching text).
- **Implementation:**  
  - Simple text search over `data/` (e.g. `services.txt`, `offices.json`, and any .txt/.json in `data/`).  
  - Later: vector DB or proper search index.
- **File:** `lib/tools/searchCompanyDocs.js` — export function + Gemini tool schema.

### 2.4 Tool registry

- **File:** `lib/tools/index.js` (or inside `lib/gemini.js`).
- Export a single array (or object) of tool definitions compatible with Vercel AI SDK + Gemini:
  - Each tool: `{ name, description, parameters }` (JSON Schema) and corresponding `execute` function.

---

## Phase 3 — Gemini Integration

### 3.1 Model and tools wiring

- **File:** `lib/gemini.js`.
- Use `@ai-sdk/google` with `createGoogleGenerativeAI()` and a model that supports tools (e.g. `gemini-1.5-flash` or `gemini-1.5-pro`).
- Define tools via AI SDK’s tool API (e.g. `tool({ description, parameters, execute })`), mapping each to:
  - `searchWeb`
  - `getOfficeLocation`
  - `searchCompanyDocs`

### 3.2 Tool-call loop

- Flow: **User message → Gemini (with tools) → model returns tool calls → execute each → send results back to model → get final text response.**
- Use Vercel AI SDK’s `streamText` (or equivalent) with `maxSteps` / tool handling so the SDK runs the loop (tool call → execute → continue) until the model returns a final answer.
- Ensure all three tools are invoked when the user asks combined questions (e.g. “Where is the nearest office and what services do we offer there?”).

### 3.3 Error handling

- If a tool throws: catch, return a clear error message in the tool result so Gemini can say “I couldn’t fetch X because …”.

---

## Phase 4 — Chat Interface (Vercel AI SDK)

### 4.1 Express server

- **File:** `server.js`.
- Use `express.json()` and `express.static('public')` if serving a simple UI.
- **Route:** `POST /chat`
  - Body: `{ message: string }` (or `{ messages: [...] }` for history).
  - Call Gemini (with tools) via `lib/gemini.js`.
  - Return **streaming** response (e.g. `Content-Type: text/event-stream` or SDK’s stream adapter) so the client can show tokens as they arrive.

### 4.2 Simple HTML chat UI

- **File:** `public/index.html`.
- Form: input + “Send” button.
- JavaScript: `fetch('/chat', { method: 'POST', body: JSON.stringify({ message }), ... })`, read stream and append to a chat div.
- Alternative: Use Vercel AI Chat component in a separate front-end repo if you prefer.

---

## Phase 5 — Data Preparation

### 5.1 Mock data

- **`data/offices.json`**  
  - Array of offices: `name`, `city`, `address`, `coordinates` (lat/lng), optional `services` array.
  - Include at least 2–3 offices (e.g. Bangalore, Mumbai, Delhi) with different services.

- **`data/services.txt`**  
  - Plain text listing company services (e.g. by office or globally).  
  - Used by `searchCompanyDocs` for “what services do we provide?”.

- **Optional:** `data/policies.pdf` or `data/policies.txt`  
  - Small sample so file search can return “policy” snippets.

### 5.2 Tool behavior

- `getOfficeLocation` reads from `data/offices.json` (and optionally uses Maps API for distance).
- `searchCompanyDocs` reads `data/*.txt` and `data/offices.json` (and optionally other files) and does simple string match or keyword search.

---

## Phase 6 — Testing Scenarios

### 6.1 Test prompts (to run manually or via simple script)

| Category | Example prompt |
|----------|----------------|
| **External (Search)** | “Tell me about our competitors.” |
| **Internal (File search)** | “What services does the Bangalore office provide?” |
| **Maps** | “Where is the nearest office to Whitefield?” |
| **Combined** | “Where is the nearest office and what services do we offer there?” |

### 6.2 Success criteria

- Gemini chooses the right tool(s) for each prompt.
- For combined prompt: both `getOfficeLocation` and `searchCompanyDocs` (and optionally `searchWeb`) are called; answer includes location + services.
- Streaming works on `POST /chat`.
- No uncaught errors; tool errors surface as clear messages in the reply.

---

## Implementation Order (when you say “proceed”)

1. **Phase 1** — Create `smart-office-assistant`, `npm init`, install deps, `.env.example`, `.gitignore`.
2. **Phase 5 (partial)** — Add minimal `data/offices.json` and `data/services.txt` so tools have something to read.
3. **Phase 2** — Implement the three tools (mock Search and Maps if needed) and tool registry.
4. **Phase 3** — Implement `lib/gemini.js` with tool definitions and tool-call loop (streaming).
5. **Phase 4** — Implement `server.js` with `POST /chat` and optional `public/index.html`.
6. **Phase 6** — Run the four test scenarios and fix any issues.

---


