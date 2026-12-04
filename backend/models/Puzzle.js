const mongoose = require("mongoose");

const puzzleSchema = new mongoose.Schema(
  {
    puzzleId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    question: {
      type: String,
      required: true,
      trim: true
    },
    acceptedAnswers: {
      type: [String],
      required: true
    },
    hint: {
      type: String,
      default: ""
    },
    reward: {
      type: String,
      default: ""
    },
    order: {
      type: Number,
      required: true
    }
  },
  {
    timestamps: true,
    collection: "puzzles"
  }
);

const Puzzle = mongoose.model("Puzzle", puzzleSchema, "puzzles");

module.exports = Puzzle;
