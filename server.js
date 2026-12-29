import app from "./app.js";
import connectDB from "./database/mongodb.js";
import { env } from "./config/env.js";



const startServer = async () => {
  try {
    await connectDB();

    app.listen(env.PORT, () => {
      console.log(` Server Running on Port ${env.PORT}!!!!!!`);
      console.log(` Environment: ${env.NODE_ENV}!!!!!`);
    });
  } catch (error) {
    console.error("❌ Server Error:", error);
  }
};

startServer();