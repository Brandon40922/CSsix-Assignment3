const fs = require("fs");
const csv = require("csv-parser");

/**
 * Reads a CSV workout file and returns:
 * { totalWorkouts: number, totalMinutes: number }
 *
 * - Uses csv-parser
 * - Auto-detects a minutes/duration column
 * - Handles missing/corrupted files with clear errors
 */
function readWorkoutData(filePath) {
  return new Promise((resolve, reject) => {
    const rows = [];

    fs.createReadStream(filePath)
      .on("error", (err) => {
        if (err.code === "ENOENT") {
          return reject(new Error(`Workout file not found: ${filePath}`));
        }
        return reject(new Error(`Error opening workout file: ${err.message}`));
      })
      .pipe(csv())
      .on("data", (row) => rows.push(row))
      .on("end", () => {
        try {
          const totalWorkouts = rows.length;

          if (totalWorkouts === 0) {
            return resolve({ totalWorkouts: 0, totalMinutes: 0 });
          }

          // Auto-detect a "minutes-like" column name
          const keys = Object.keys(rows[0]).map((k) => k.trim());
          const lowerMap = new Map(keys.map((k) => [k.toLowerCase(), k]));

          const minuteKey =
            lowerMap.get("minutes") ||
            keys.find((k) => k.toLowerCase().includes("minute")) ||
            lowerMap.get("duration") ||
            keys.find((k) => k.toLowerCase().includes("duration"));

          if (!minuteKey) {
            throw new Error(
              `Could not find a minutes/duration column. Found columns: ${keys.join(", ")}`
            );
          }

          let totalMinutes = 0;
          for (const row of rows) {
            const rawVal = row[minuteKey];

            const n = Number(rawVal);
            if (Number.isNaN(n)) {
              throw new Error(`Invalid minutes value "${rawVal}" in column "${minuteKey}"`);
            }
            totalMinutes += n;
          }

          resolve({ totalWorkouts, totalMinutes });
        } catch (err) {
          reject(new Error(`Workout CSV is corrupted or invalid: ${err.message}`));
        }
      });
  });
}

module.exports = { readWorkoutData };


