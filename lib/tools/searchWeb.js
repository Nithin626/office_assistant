/**
 * Tool 1: Google Search (mock implementation).
 * Use Google Custom Search API later by setting GOOGLE_CSE_ID and using axios.
 */

const MOCK_RESULTS = [
  { title: "Company overview - Tech industry", snippet: "Odoo is a leading provider of enterprise software solutions.", link: "https://www.odoo.com/" },
  { title: "Competitor analysis 2024", snippet: "Market trends and competitor landscape for enterprise software.", link: "https://example.com/competitors" },
];

async function searchWeb(query) {
  if (!query || typeof query !== "string") {
    return { error: "Please provide a search query (string)." };
  }
  // Mock: return fixed results. Replace with Google Custom Search API when ready.
  const q = query.toLowerCase();
  const results = MOCK_RESULTS.map((r) => ({
    ...r,
    snippet: `${r.snippet} [Query: "${query}"]`,
  }));
  return { results, query };
}

// Gemini / AI SDK tool schema
const schema = {
  name: "searchWeb",
  description: "Search the web for external information about companies, competitors, or general facts. Use for questions about market, competitors, or public information.",
  parameters: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "The search query (e.g. 'competitors in enterprise software')",
      },
    },
    required: ["query"],
  },
};

module.exports = { searchWeb, schema };
