
import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const connection = await mongoose.connect(
      process.env.MONGO_URI,
      {
        serverSelectionTimeoutMS: 5000,
      }
    );

    console.log(
      `MongoDB Connected: ${connection.connection.host}`
    );

    return true;

  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);

    return false;
  }
};

export default connectDB;
