require("dotenv").config();
const express = require("express");
const { streamChatResponse } = require("./lib/gemini");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static("public"));

app.post("/chat", async (req, res) => {
  const message = req.body?.message;
  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "Body must include { message: string }." });
  }

  try {
    const result = await streamChatResponse(message);
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Transfer-Encoding", "chunked");

    for await (const chunk of result.textStream) {
      res.write(chunk);
    }
    res.end();
  } catch (err) {
    console.error(err);
    const msg = err.message ? err.message.toLowerCase() : "";
    if (msg.includes("429") || msg.includes("quota") || msg.includes("rate limit") || msg.includes("exhausted")) {
      return res.status(429).json({ error: "API rate limit exceeded." });
    }
    res.status(500).json({ error: err.message || "Chat request failed." });
  }
});

app.listen(PORT, () => {
  console.log(`Smart Office Assistant running at http://localhost:${PORT}`);
  console.log("POST /chat with { \"message\": \"your question\" }");
  console.log("Open public/index.html in browser for the chat UI.");
});
