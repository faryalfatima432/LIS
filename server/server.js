
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";

import connectDB from "./config/db.js";
import healthRoutes from "./routes/healthRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import patientRoutes from "./routes/patientRoutes.js";
import testRoutes from "./routes/testRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import sampleRoutes from "./routes/sampleRoutes.js";
import resultRoutes from "./routes/resultRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import settingRoutes from "./routes/settingsRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";

dotenv.config();

const app = express();
const configuredClientOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((url) => url.trim())
  .filter(Boolean)
  .map((url) => new URL(url).origin);
const clientOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://clinisys-frontend.vercel.app",
  ...configuredClientOrigins,
];

// Middleware
app.use(
  cors({
    origin: clientOrigins,
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Main API routes
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/tests", testRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/samples", sampleRoutes);
app.use("/api/results", resultRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/settings", settingRoutes);
app.use("/api/users", userRoutes);
app.use("/api/dashboard", dashboardRoutes);

// API test route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "LIS API is running",
  });
});

// 404 handler — must remain after all API routes
app.use((req, res) => {
  console.log("404 Route Not Found:", req.method, req.originalUrl);

  res.status(404).json({
    success: false,
    message: "API route not found",
    path: req.originalUrl,
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error("Server Error:", error);

  const isValidationError =
    error.name === "ValidationError" || error.name === "CastError";
  const isDuplicateError = error.code === 11000;
  const statusCode = isDuplicateError
    ? 409
    : isValidationError
      ? 400
      : 500;
  const message = isDuplicateError
    ? "A record with this value already exists."
    : error.name === "ValidationError"
      ? Object.values(error.errors || {})
          .map((validationError) => validationError.message)
          .join(" ")
      : error.name === "CastError"
        ? "One or more supplied values are invalid."
        : error.message || "Internal Server Error";

  res.status(statusCode).json({
    success: false,
    message,
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log("--------------------------------");
    console.log("LIS SERVER STARTED");
    console.log(`Server: http://localhost:${PORT}`);
    console.log(`Health: http://localhost:${PORT}/api/health`);
    console.log(`Patients: http://localhost:${PORT}/api/patients`);
    console.log("--------------------------------");
  });
};

startServer();