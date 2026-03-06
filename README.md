# Smart Office / Company Assistant

AI assistant using **Gemini** (Vercel AI SDK) with tools: **Google Search** (Currently live api is not used), **Office locations**, and **Company doc search**.

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Environment**

   Generate a .env file and add the following line:

   ```
   GOOGLE_GENERATIVE_AI_API_KEY=your_actual_key_here
   ```

   Get a key: [Google AI Studio](https://aistudio.google.com/apikey).

3. **Run the server**

   ```bash
   npm start
   ```

   Server runs at `http://localhost:3000`.

## Usage

- **API:** `POST /chat` with JSON body: `{ "message": "Your question here" }`. Response is streaming plain text.
- **UI:** Open `http://localhost:3000` in a browser (serves `public/index.html`).

## Test prompts

| Type | Example |
|------|--------|
| External (search) | "Tell me about our competitors." |
| Internal (docs) | "What services does the Bangalore office provide?" |
| Maps / location | "Where is the nearest office to Whitefield?" |
| **Places near office** | "Good restaurants near our Bangalore office?" / "Cafes near Mumbai office?" |
| **Distance / navigation** | "I'm in Koramangala, how far is the Bangalore office in km?" / "Distance from Andheri to Mumbai office?" (Currently this feature is not implemented)|
| Combined | "Where is the nearest office and what services do we offer there?" |

## Project structure

- `server.js` — Express app, `POST /chat`
- `lib/gemini.js` — Gemini + tools wiring, streaming
- `lib/tools/` — `searchWeb`, `getOfficeLocation`, `searchCompanyDocs`
- `data/` — `offices.json`, `services.txt`, `policies.txt` , `benefits.txt`

## Docs and PDFs

The internal docs tool (`searchCompanyDocs`) currently reads **plain text** files only (`.txt`) plus `offices.json`.  
Supporting PDFs would require an extra step to **parse each PDF into plain text** on the server before searching it.

To keep the system simple and reliable, it’s recommended to:

- **Export / save your PDFs as `.txt` files** (for example `policies.txt`, `benefits.txt`), and  
- Add those filenames to the `txtFiles` array in `lib/tools/searchCompanyDocs.js`.

This avoids maintaining PDF parsing code and keeps search fast and easy to debug.



