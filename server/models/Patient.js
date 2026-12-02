
import mongoose from "mongoose";
import { isValidEmail, isValidPhone } from "../utils/validators.js";

const patientSchema = new mongoose.Schema(
  {
    patientId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      match: [/^LIS-\d{4}-[A-F0-9]{8}$/, "Patient ID format is invalid."],
      index: true,
    },

    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: [2, "Patient name must be at least 2 characters."],
      maxlength: [100, "Patient name cannot exceed 100 characters."],
    },

    dateOfBirth: {
      type: Date,
      required: true,
      validate: {
        validator: (value) => value instanceof Date && !Number.isNaN(value.getTime()) && value <= new Date(),
        message: "Date of birth must be a valid date in the past.",
      },
    },

    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
      required: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
      maxlength: [20, "Phone number cannot exceed 20 characters."],
      validate: {
        validator: isValidPhone,
        message: "Enter a valid phone number with 8 to 15 digits.",
      },
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: "",
      maxlength: [254, "Email cannot exceed 254 characters."],
      validate: {
        validator: (value) => !value || isValidEmail(value),
        message: "Enter a valid email address.",
      },
    },

    bloodGroup: {
      type: String,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Unknown"],
      default: "Unknown",
    },

    address: {
      type: String,
      trim: true,
      default: "",
      maxlength: [500, "Address cannot exceed 500 characters."],
    },

    emergencyContact: {
      type: String,
      trim: true,
      default: "",
      maxlength: [20, "Emergency contact cannot exceed 20 characters."],
      validate: {
        validator: (value) => !value || isValidPhone(value),
        message: "Enter a valid emergency contact with 8 to 15 digits.",
      },
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Patient = mongoose.model("Patient", patientSchema);

export default Patient;
