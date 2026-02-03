const fs = require("fs").promises;
const path = require("path");
const { readWorkoutData } = require("../workoutReader");

describe("readWorkoutData", () => {
  const tempDir = path.join(__dirname, "temp_csv");

  beforeAll(async () => {
    await fs.mkdir(tempDir, { recursive: true });
  });

  afterAll(async () => {
    const files = await fs.readdir(tempDir);
    await Promise.all(files.map((f) => fs.unlink(path.join(tempDir, f))));
    await fs.rmdir(tempDir);
  });

  test("reads a valid CSV and returns total workouts + total minutes", async () => {
    const filePath = path.join(tempDir, "workouts.csv");

    const csvData = `type,minutes
run,30
lift,45
bike,60
`;
    await fs.writeFile(filePath, csvData);

    const result = await readWorkoutData(filePath);
    expect(result.totalWorkouts).toBe(3);
    expect(result.totalMinutes).toBe(135);
  });

  test("throws a helpful error when the file is missing", async () => {
    const missingPath = path.join(tempDir, "missing.csv");
    await expect(readWorkoutData(missingPath)).rejects.toThrow("Workout file not found");
  });

  test("throws an error when minutes values are invalid", async () => {
    const filePath = path.join(tempDir, "bad.csv");

    const csvData = `type,minutes
run,abc
`;
    await fs.writeFile(filePath, csvData);

    await expect(readWorkoutData(filePath)).rejects.toThrow("Workout CSV is corrupted or invalid");
  });
});
