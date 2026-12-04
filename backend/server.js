const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const puzzleRouter = require("./routes/puzzles");

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({
  origin: ["http://localhost:5173", process.env.FRONTEND_URL].filter(Boolean)
}));
app.use(express.json());
app.use("/api/puzzles", puzzleRouter);

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Sublevel 13 backend is running",
    database: "connected"
  });
});

async function startServer() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing from backend/.env");
    }

    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: "sublevel13"
    });

    console.log("MongoDB connected to sublevel13");
    app.listen(port, () => {
      console.log(`Sublevel 13 backend running on port ${port}`);
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const uri = process.env.MONGODB_URI;
    console.error(uri ? message.split(uri).join("[redacted]") : message);
  }
}

startServer();
