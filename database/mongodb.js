
import mongoose from "mongoose";
import { env } from "../config/env.js";

let isListenersAttached = false;

const attachConnectionListeners = () => {
  if (isListenersAttached) return;
  isListenersAttached = true;

  mongoose.connection.on("connected", () => {
    console.log("✅ MongoDB Connected Successfully!");
    console.log("📦 Database: ai-events-organiser");
    console.log("🌐 Host: 127.0.0.1:27017");
  });

  mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB Disconnected. Attempting to reconnect...");
  });

  mongoose.connection.on("reconnected", () => {
    console.log("MongoDB Reconnected!");
  });

  mongoose.connection.on("error", (err) => {
    console.error("MongoDB Runtime Error:", err.message);
  });
};

const connectDB = async () => {
  const uri =
    env.MONGO_URI ||
    "mongodb://127.0.0.1:27017/ai-events-organiser";

  attachConnectionListeners();

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      family: 4,
    });

  } catch (error) {
    console.error("MongoDB Connection Failed!");
    console.error(error.message);
    process.exit(1);
  }
};

export default connectDB;
