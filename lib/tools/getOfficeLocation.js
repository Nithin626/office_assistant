/**
 * Tool 2: Office location from data/offices.json (and optionally Google Maps later).
 */

const path = require("path");
const fs = require("fs");

const DATA_DIR = path.join(__dirname, "../../data");
const OFFICES_PATH = path.join(DATA_DIR, "offices.json");

function loadOffices() {
  try {
    const raw = fs.readFileSync(OFFICES_PATH, "utf8");
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

function getOfficeLocation(cityOrLocation) {
  const offices = loadOffices();
  if (!offices.length) {
    return { error: "No office data available." };
  }
  const search = (cityOrLocation || "").toString().toLowerCase().trim();
  if (!search) {
    return {
      offices: offices.map((o) => ({
        name: o.name,
        city: o.city,
        address: o.address,
        coordinates: o.coordinates,
        services: o.services,
      })),
      message: "All offices listed above.",
    };
  }
  const matched = offices.filter(
    (o) =>
      o.city.toLowerCase().includes(search) ||
      o.region.toLowerCase().includes(search) ||
      o.name.toLowerCase().includes(search) ||
      o.address.toLowerCase().includes(search)
  );
  if (matched.length === 0) {
    return {
      message: `No office found for "${cityOrLocation}".`,
      availableCities: offices.map((o) => o.city),
    };
  }
  return {
    offices: matched.map((o) => ({
      name: o.name,
      city: o.city,
      region: o.region,
      address: o.address,
      coordinates: o.coordinates,
      services: o.services,
    })),
  };
}

const schema = {
  name: "getOfficeLocation",
  description: "Get office location(s) by city or area (e.g. Whitefield, Bangalore, Mumbai). Returns address, coordinates, and services. Use for 'nearest office', 'office in X', directions.",
  parameters: {
    type: "object",
    properties: {
      city: {
        type: "string",
        description: "City name or area (e.g. 'Whitefield', 'Bangalore', 'Mumbai')",
      },
    },
    required: ["city"],
  },
};

module.exports = { getOfficeLocation, schema };
