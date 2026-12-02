
import mongoose from "mongoose";
import { isValidEmail } from "../utils/validators.js";

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: [2, "Name must be at least 2 characters."],
      maxlength: [100, "Name cannot exceed 100 characters."],
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [254, "Email cannot exceed 254 characters."],
      validate: {
        validator: isValidEmail,
        message: "Enter a valid email address.",
      },
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      maxlength: [128, "Password cannot exceed 128 characters."],
      select: false,
    },
    role: {
      type: String,
      enum: [
        "super_admin",
        "lab_admin",
        "receptionist",
        "lab_technician",
        "pathologist",
        "phlebotomist",
      ],
      default: "receptionist",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;
