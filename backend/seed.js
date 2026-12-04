const dotenv = require("dotenv");
dotenv.config();

const mongoose = require("mongoose");
const Puzzle = require("./models/Puzzle");

const puzzles = [
  {
    puzzleId: "records",
    title: "Archive File R-07",
    question:
      "The dosage used during each trial was twice the previous amount: 3 mg, 6 mg, 12 mg, 24 mg. Enter the dosage used during the fifth trial.",
    acceptedAnswers: ["48", "048"],
    hint: "Each dosage is twice the previous dosage.",
    reward: "Laboratory keycard",
    order: 1
  },
  {
    puzzleId: "specimen",
    title: "Specimen Growth Sequence",
    question:
      "The recorded specimen growth values are 1, 1, 2, 3, 5. Enter the next value required by the stabilization system.",
    acceptedAnswers: ["8"],
    hint: "Each value is the sum of the previous two values.",
    reward: "Emergency fuse",
    order: 2
  },
  {
    puzzleId: "security",
    title: "Emergency Exit Authorization",
    question:
      "The security protocol converts each letter into its position in the alphabet, where A = 1, B = 2, and C = 3. Convert the word EXIT into its numerical access code.",
    acceptedAnswers: ["524920"],
    hint: "E is 5, X is 24, I is 9, and T is 20.",
    reward: "Emergency exit authorization",
    order: 3
  }
];

function logErrorMessage(error) {
  const message = error instanceof Error ? error.message : String(error);
  const uri = process.env.MONGODB_URI;
  console.error(uri ? message.split(uri).join("[redacted]") : message);
}

async function seedPuzzles() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing from backend/.env");
    }

    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: "sublevel13"
    });

    for (const puzzle of puzzles) {
      await Puzzle.updateOne(
        { puzzleId: puzzle.puzzleId },
        { $set: puzzle },
        { upsert: true }
      );
    }

    console.log("3 puzzles seeded successfully");
  } catch (error) {
    logErrorMessage(error);
    process.exitCode = 1;
  } finally {
    try {
      await mongoose.disconnect();
    } catch (error) {
      logErrorMessage(error);
      process.exitCode = 1;
    }
  }
}

seedPuzzles();
