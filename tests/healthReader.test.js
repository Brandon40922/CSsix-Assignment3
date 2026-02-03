const fs = require("fs").promises;
const path = require("path");
const { readHealthData } = require("../healthReader");

describe("readHealthData", () => {
  const tempDir = path.join(__dirname, "temp_json");

  beforeAll(async () => {
    await fs.mkdir(tempDir, { recursive: true });
  });

  afterAll(async () => {
    const files = await fs.readdir(tempDir);
    await Promise.all(files.map((f) => fs.unlink(path.join(tempDir, f))));
    await fs.rmdir(tempDir);
  });

  test("reads valid JSON array and counts entries", async () => {
    const filePath = path.join(tempDir, "health.json");
    await fs.writeFile(filePath, JSON.stringify([{ a: 1 }, { a: 2 }, { a: 3 }]));

    const result = await readHealthData(filePath);
    expect(result).toEqual({ totalHealthEntries: 3 });
  });

  test("throws a helpful error when the file is missing", async () => {
    const missingPath = path.join(tempDir, "missing.json");
    await expect(readHealthData(missingPath)).rejects.toThrow("Health file not found");
  });

  test("throws a helpful error when JSON is invalid", async () => {
    const filePath = path.join(tempDir, "bad.json");
    await fs.writeFile(filePath, "{not valid json");

    await expect(readHealthData(filePath)).rejects.toThrow("Invalid JSON in health file");
  });
});

