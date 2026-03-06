require("dotenv").config();
const { google } = require("@ai-sdk/google");
const { streamText } = require("ai");
const { createTools } = require("./tools");

const DEFAULT_MODEL = "gemini-2.5-flash";

/**
 * Stream a response from Gemini with tools (searchWeb, getOfficeLocation, searchCompanyDocs).
 * Uses maxSteps so the model can call tools and we send results back until it returns a final answer.
 */
async function streamChatResponse(userMessage, options = {}) {
  const modelId = options.model || DEFAULT_MODEL;
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!apiKey) {
    throw new Error("GOOGLE_GENERATIVE_AI_API_KEY is not set in .env");
  }
  const model = google(modelId);
  const tools = createTools();

  const systemPrompt = `You are a helpful company assistant. You have access to:
1. searchWeb - for external info (competitors, market, general web search)
2. getOfficeLocation - for office addresses, cities (e.g. Whitefield, Bangalore, Mumbai), and which services each office has
3. searchCompanyDocs - for internal docs (services, policies, leave, expenses)

Use the right tool(s) for each question. For "nearest office and what services" use getOfficeLocation and searchCompanyDocs. Answer concisely and accurately based on tool results.`;

  const result = streamText({
    model,
    system: systemPrompt,
    prompt: userMessage,
    tools,
    maxSteps: 5,
  });

  return result;
}

module.exports = { streamChatResponse };
