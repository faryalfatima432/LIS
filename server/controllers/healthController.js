
import mongoose from "mongoose";

export const getHealth = (req, res) => {
  const databaseStatus =
    mongoose.connection.readyState === 1
      ? "Connected"
      : "Disconnected";

  const backendStatus = "Connected";

  res.status(200).json({
    success: true,
    message: "LIS Backend is running",

    system: "Laboratory Information System",

    backend: {
      status: backendStatus,
    },

    database: {
      status: databaseStatus,
    },

    timestamp: new Date().toISOString(),
  });
};
