const fs = require("fs").promises;

function findFirstArray(obj) {
  if (!obj || typeof obj !== "object") return null;

  // If any direct property is an array, use the first one
  for (const key of Object.keys(obj)) {
    if (Array.isArray(obj[key])) return obj[key];
  }

  // Otherwise, look one level deep for an array
  for (const key of Object.keys(obj)) {
    const val = obj[key];
    if (val && typeof val === "object" && !Array.isArray(val)) {
      for (const subKey of Object.keys(val)) {
        if (Array.isArray(val[subKey])) return val[subKey];
      }
    }
  }

  return null;
}

/**
 * Reads a JSON health file and returns:
 * { totalHealthEntries: number }
 *
 * Accepts common shapes:
 *  - [ ... ]
 *  - { entries: [ ... ] }
 *  - { data: [ ... ] }, { metrics: [ ... ] }, { records: [ ... ] }, etc.
 *  - nested one-level objects that contain an array
 */
async function readHealthData(filePath) {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    const parsed = JSON.parse(raw);

    let entries = null;

    if (Array.isArray(parsed)) {
      entries = parsed;
    } else {
      // Try common key names first
      const candidates = ["entries", "data", "metrics", "records", "results", "items", "logs"];
      for (const key of candidates) {
        if (Array.isArray(parsed?.[key])) {
          entries = parsed[key];
          break;
        }
      }

      // If still not found, attempt to locate the first array anywhere (shallow + one-level deep)
      if (!entries) entries = findFirstArray(parsed);
    }

    if (!Array.isArray(entries)) {
      throw new Error(
        "Invalid JSON format: could not find an array of health entries (tried entries/data/metrics/records/results/items/logs)"
      );
    }

    return { totalHealthEntries: entries.length };
  } catch (err) {
    if (err.code === "ENOENT") {
      throw new Error(`Health file not found: ${filePath}`);
    }
    if (err.name === "SyntaxError") {
      throw new Error(`Invalid JSON in health file: ${filePath}`);
    }
    throw err;
  }
}

module.exports = { readHealthData };


