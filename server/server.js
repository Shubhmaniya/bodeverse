import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";

dotenv.config({ path: "../.env" });
// Fallback if running directly from server directory
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/boardverse";

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);

// Health check route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "BoardVerse API is running" });
});

// Database connection and server start
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log(" connected to MongoDB database");
    app.listen(PORT, "0.0.0.0", () => {
      console.log(` BoardVerse Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error(" MongoDB connection error:", err.message);
    app.listen(PORT, "0.0.0.0", () => {
      console.log(
        `⚠️ BoardVerse Server running on port ${PORT} (without MongoDB)`,
      );
    });
  });
