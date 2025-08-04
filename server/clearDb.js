import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/user.model.js";

dotenv.config();

const clearDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/registration");
    console.log("✅ Connected to MongoDB");

    // Clear all users
    const result = await User.deleteMany({});
    console.log(`✅ Deleted ${result.deletedCount} users from database`);

    // Close connection
    await mongoose.connection.close();
    console.log("✅ Database connection closed");
  } catch (error) {
    console.error("❌ Error clearing database:", error);
  }
};

clearDatabase(); 