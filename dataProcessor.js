require("dotenv").config();

const { readWorkoutData } = require("./workoutReader");
const { readHealthData } = require("./healthReader");

async function processFiles() {
  const userName = process.env.USER_NAME || "User";
  const weeklyGoal = Number(process.env.WEEKLY_GOAL || 0);

  console.log(`Processing data for: ${userName}`);

  try {
    console.log("📁 Reading workout data...");
    const workoutResult = await readWorkoutData("./data/workouts.csv");
    console.log(`Total workouts: ${workoutResult.totalWorkouts}`);
    console.log(`Total minutes: ${workoutResult.totalMinutes}`);

    console.log("📁 Reading health data...");
    const healthResult = await readHealthData("./data/health-metrics.json");
    console.log(`Total health entries: ${healthResult.totalHealthEntries}`);

    console.log("\n=== SUMMARY ===");
    console.log(`Workouts found: ${workoutResult.totalWorkouts}`);
    console.log(`Total workout minutes: ${workoutResult.totalMinutes}`);
    console.log(`Health entries found: ${healthResult.totalHealthEntries}`);
    console.log(`Weekly goal: ${weeklyGoal} minutes`);

    if (weeklyGoal > 0 && workoutResult.totalMinutes >= weeklyGoal) {
      console.log(`🎉 Congratulations ${userName}! You have exceeded your weekly goal!`);
    } else if (weeklyGoal > 0) {
      const remaining = weeklyGoal - workoutResult.totalMinutes;
      console.log(`💪 Keep going ${userName}! You need ${remaining} more minutes to hit your goal.`);
    } else {
      console.log("ℹ️ No weekly goal set (WEEKLY_GOAL is missing or invalid).");
    }
  } catch (err) {
    console.error("❌ Error processing files:", err.message);
  }
}

processFiles();

module.exports = { processFiles };


