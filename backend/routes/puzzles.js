const express = require("express");
const Puzzle = require("../models/Puzzle");

const router = express.Router();

function normalizeAnswer(value) {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/[\s-]/g, "");
}

router.post("/:puzzleId/validate", async (req, res) => {
  const { answer } = req.body || {};

  if (answer === undefined || answer === null) {
    return res.status(400).json({
      correct: false,
      message: "An answer is required."
    });
  }

  try {
    const puzzle = await Puzzle.findOne({
      puzzleId: req.params.puzzleId.toLowerCase()
    });

    if (!puzzle) {
      return res.status(404).json({
        correct: false,
        message: "Puzzle not found."
      });
    }

    const normalizedAnswer = normalizeAnswer(answer);
    const isCorrect = puzzle.acceptedAnswers.some(
      (acceptedAnswer) => normalizeAnswer(acceptedAnswer) === normalizedAnswer
    );

    if (isCorrect) {
      return res.json({
        correct: true,
        message: "Answer accepted.",
        reward: puzzle.reward
      });
    }

    return res.json({
      correct: false,
      message: "Incorrect answer."
    });
  } catch {
    return res.status(500).json({
      correct: false,
      message: "Unable to validate the answer."
    });
  }
});

module.exports = router;
