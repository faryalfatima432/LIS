
import mongoose from "mongoose";

const settingsSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: "main",
      unique: true,
    },

    laboratoryName: {
      type: String,
      default: "My Laboratory",
      trim: true,
    },

    registrationNumber: {
      type: String,
      default: "",
      trim: true,
    },

    phone: {
      type: String,
      default: "",
      trim: true,
    },

    email: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
    },

    address: {
      type: String,
      default: "",
      trim: true,
    },

    reportFooter: {
      type: String,
      default: "Thank you for choosing our laboratory.",
      trim: true,
    },

    reportDisclaimer: {
      type: String,
      default: "Please consult your healthcare provider for interpretation of results.",
      trim: true,
    },

    currency: {
      type: String,
      default: "PKR",
      enum: ["PKR", "USD", "GBP", "EUR"],
    },

    timezone: {
      type: String,
      default: "Asia/Karachi",
    },
  },
  {
    timestamps: true,
  }
);

const Settings = mongoose.model("Settings", settingsSchema);

export default Settings;
