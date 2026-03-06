const { tool } = require("ai");
const { z } = require("zod");
const { searchWeb } = require("./searchWeb");
const { getOfficeLocation } = require("./getOfficeLocation");
const { searchCompanyDocs } = require("./searchCompanyDocs");

function createTools() {
  return {
    searchWeb: tool({
      description: "Search the web for external information about companies, competitors, or general facts.",
      parameters: z.object({
        query: z.string().describe("The search query"),
      }),
      execute: async ({ query }) => {
        try {
          const out = await searchWeb(query);
          return JSON.stringify(out);
        } catch (e) {
          return JSON.stringify({ error: e.message });
        }
      },
    }),
    getOfficeLocation: tool({
      description:
        "Get office location(s) by city or area (e.g. Whitefield, Bangalore, Mumbai). Returns address, coordinates, and services.",
      parameters: z.object({
        city: z.string().describe("City name or area"),
      }),
      execute: async ({ city }) => {
        try {
          const out = getOfficeLocation(city);
          return JSON.stringify(out);
        } catch (e) {
          return JSON.stringify({ error: e.message });
        }
      },
    }),
    searchCompanyDocs: tool({
      description: "Search internal company documents (services, policies, office info).",
      parameters: z.object({
        query: z.string().describe("Search query for internal docs"),
      }),
      execute: async ({ query }) => {
        try {
          const out = searchCompanyDocs(query);
          return JSON.stringify(out);
        } catch (e) {
          return JSON.stringify({ error: e.message });
        }
      },
    }),
  };
}

module.exports = { createTools };
