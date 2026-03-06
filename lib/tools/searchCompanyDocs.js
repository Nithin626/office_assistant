/**
 * Tool 3: Simple text search over data/ (services.txt, offices.json, policies.txt).
 */

const path = require("path");
const fs = require("fs");

const DATA_DIR = path.join(__dirname, "../../data");
const MAX_SNIPPET_LEN = 300;

function loadTextFile(filePath) {
  try {
    return fs.readFileSync(filePath, "utf8");
  } catch {
    return "";
  }
}

function searchCompanyDocs(query) {
  if (!query || typeof query !== "string") {
    return { error: "Please provide a search query (string)." };
  }
  const q = query.toLowerCase().trim();
  const results = [];

  // Search all .txt files in data dir
  let txtFiles = [];
  try {
    txtFiles = fs.readdirSync(DATA_DIR).filter(f => f.endsWith(".txt"));
  } catch (e) {
    txtFiles = ["services.txt", "policies.txt", "benefits.txt", "faq.txt"];
  }

  const stopWords = new Set(["what", "are", "is", "some", "my", "the", "a", "an", "and", "or", "to", "for", "of", "in", "on", "at", "with", "about", "could", "you", "let", "me", "know", "hey", "please", "explain", "how", "when", "where", "why", "who", "which", "there", "any", "does"]);
  const queryWords = q.split(/\s+/).filter(w => w.length > 2 && !stopWords.has(w));

  const allMatches = [];

  for (const name of txtFiles) {
    const fullPath = path.join(DATA_DIR, name);
    const content = loadTextFile(fullPath);
    if (!content) continue;
    const lines = content.split(/\r?\n/);

    for (let i = 0; i < lines.length; i++) {
      const lineLower = lines[i].toLowerCase();
      let score = 0;

      if (lineLower.includes(q)) {
        score += 10;
      }

      for (const w of queryWords) {
        if (lineLower.includes(w)) {
          score += 1;
        }
      }

      if (score > 0) {
        const snippet = lines.slice(Math.max(0, i - 1), i + 2).join(" ").trim();
        allMatches.push({ source: name, snippet, score });
      }
    }
  }

  // Sort by score descending
  allMatches.sort((a, b) => b.score - a.score);

  // Deduplicate by snippet
  for (const match of allMatches) {
    if (!results.some(r => r.snippet === match.snippet)) {
      results.push({
        source: match.source,
        snippet: match.snippet.length > MAX_SNIPPET_LEN ? match.snippet.slice(0, MAX_SNIPPET_LEN) + "..." : match.snippet,
      });
      if (results.length >= 15) break;
    }
  }

  // Search offices.json (services, city, name)
  const officesPath = path.join(DATA_DIR, "offices.json");
  try {
    const raw = fs.readFileSync(officesPath, "utf8");
    const offices = JSON.parse(raw);
    const officeText = JSON.stringify(offices).toLowerCase();
    if (officeText.includes(q)) {
      for (const o of offices) {
        const str = [o.name, o.city, o.address, (o.services || []).join(" ")].join(" ");
        if (str.toLowerCase().includes(q)) {
          results.push({
            source: "offices.json",
            snippet: `${o.name}, ${o.city}: ${(o.services || []).join(", ")}`,
          });
        }
      }
    }
  } catch (_) { }

  return {
    query,
    results: results.slice(0, 15),
    message: results.length ? `${results.length} relevant snippet(s) found.` : "No matching snippets in company docs.",
  };
}

const schema = {
  name: "searchCompanyDocs",
  description: "Search internal company documents (services, policies, office info). Use for 'what services do we provide', 'Bangalore office services', 'leave policy', etc.",
  parameters: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "Search query for internal docs (e.g. 'services Bangalore', 'leave policy')",
      },
    },
    required: ["query"],
  },
};

module.exports = { searchCompanyDocs, schema };
