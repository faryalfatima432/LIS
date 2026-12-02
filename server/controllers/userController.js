import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/Users.js";
import { isValidEmail } from "../utils/validators.js";

const userRoles = [
  "super_admin",
  "lab_admin",
  "receptionist",
  "lab_technician",
  "pathologist",
  "phlebotomist",
];

const publicUserFields = "fullName email role isActive createdAt";

const validId = (id) => mongoose.isValidObjectId(id);

const sendUserError = (res, error, fallbackMessage) => {
  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "An account with this email already exists.",
    });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: Object.values(error.errors || {})
        .map((item) => item.message)
        .join(" "),
    });
  }

  return res.status(500).json({
    success: false,
    message: error.message || fallbackMessage,
  });
};

const serializeUser = (user) => ({
  id: user._id,
  fullName: user.fullName,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  createdAt: user.createdAt,
});

export const updateMyProfile = async (req, res) => {
  try {
    const updates = {};

    if (req.body.fullName !== undefined) {
      if (typeof req.body.fullName !== "string") {
        return res.status(400).json({
          success: false,
          message: "Name must be text.",
        });
      }

      updates.fullName = req.body.fullName.trim();
    }

    if (req.body.email !== undefined) {
      if (
        typeof req.body.email !== "string" ||
        !isValidEmail(req.body.email.trim())
      ) {
        return res.status(400).json({
          success: false,
          message: "Enter a valid email address.",
        });
      }

      updates.email = req.body.email.trim().toLowerCase();
    }

    if (req.body.password !== undefined && req.body.password !== "") {
      if (
        typeof req.body.password !== "string" ||
        req.body.password.length < 8 ||
        req.body.password.length > 128
      ) {
        return res.status(400).json({
          success: false,
          message: "New password must be between 8 and 128 characters.",
        });
      }

      if (req.body.password !== req.body.confirmPassword) {
        return res.status(400).json({
          success: false,
          message: "Password confirmation does not match.",
        });
      }
    }

    if (Object.keys(updates).length === 0 && !req.body.password) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one profile detail to update.",
      });
    }

    const user = await User.findById(req.user._id).select("+password");
    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: "Active account not found.",
      });
    }

    if (req.body.password) {
      if (
        typeof req.body.currentPassword !== "string" ||
        !(await bcrypt.compare(req.body.currentPassword, user.password))
      ) {
        return res.status(400).json({
          success: false,
          message: "Current password is incorrect.",
        });
      }

      updates.password = await bcrypt.hash(req.body.password, 12);
    }

    Object.assign(user, updates);
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: serializeUser(user),
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return sendUserError(res, error, "Unable to update profile.");
  }
};

export const getUsers = async (req, res) => {
  try {
    const users = await User.find({})
      .select(publicUserFields)
      .sort({ isActive: -1, fullName: 1 });

    return res.status(200).json({
      success: true,
      users: users.map(serializeUser),
    });
  } catch (error) {
    console.error("Get users error:", error);
    return sendUserError(res, error, "Unable to load users.");
  }
};

export const createUser = async (req, res) => {
  try {
    const { fullName, email, password, confirmPassword, role } = req.body;

    if (
      typeof fullName !== "string" ||
      fullName.trim().length < 2 ||
      fullName.trim().length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 100 characters.",
      });
    }

    if (typeof email !== "string" || !isValidEmail(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address.",
      });
    }

    if (
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 128
    ) {
      return res.status(400).json({
        success: false,
        message: "Password must be between 8 and 128 characters.",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Password confirmation does not match.",
      });
    }

    if (!userRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Select a valid role.",
      });
    }

    const user = await User.create({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      password: await bcrypt.hash(password, 12),
      role,
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: "User account created successfully.",
      user: serializeUser(user),
    });
  } catch (error) {
    console.error("Create user error:", error);
    return sendUserError(res, error, "Unable to create user account.");
  }
};

export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const updates = {};
    const { fullName, email, role, isActive, password, confirmPassword } =
      req.body;

    if (fullName !== undefined) {
      if (
        typeof fullName !== "string" ||
        fullName.trim().length < 2 ||
        fullName.trim().length > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Name must be between 2 and 100 characters.",
        });
      }
      updates.fullName = fullName.trim();
    }

    if (email !== undefined) {
      if (typeof email !== "string" || !isValidEmail(email.trim())) {
        return res.status(400).json({
          success: false,
          message: "Enter a valid email address.",
        });
      }
      updates.email = email.trim().toLowerCase();
    }

    if (role !== undefined) {
      if (!userRoles.includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Select a valid role.",
        });
      }
      updates.role = role;
    }

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "Account status must be active or inactive.",
        });
      }
      updates.isActive = isActive;
    }

    if (password !== undefined && password !== "") {
      if (
        typeof password !== "string" ||
        password.length < 8 ||
        password.length > 128
      ) {
        return res.status(400).json({
          success: false,
          message: "Password must be between 8 and 128 characters.",
        });
      }
      if (password !== confirmPassword) {
        return res.status(400).json({
          success: false,
          message: "Password confirmation does not match.",
        });
      }
      updates.password = await bcrypt.hash(password, 12);
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one user detail to update.",
      });
    }

    if (
      id === req.user._id.toString() &&
      (updates.isActive === false ||
        (updates.role && updates.role !== req.user.role))
    ) {
      return res.status(400).json({
        success: false,
        message: "You cannot deactivate or change the role of your own account here.",
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (
      user.role === "super_admin" &&
      user.isActive &&
      (updates.role && updates.role !== "super_admin" ||
        updates.isActive === false)
    ) {
      const activeAdmins = await User.countDocuments({
        role: "super_admin",
        isActive: true,
      });

      if (activeAdmins <= 1) {
        return res.status(400).json({
          success: false,
          message: "The last active super admin cannot be deactivated or demoted.",
        });
      }
    }

    Object.assign(user, updates);
    await user.save();

    return res.status(200).json({
      success: true,
      message: "User account updated successfully.",
      user: serializeUser(user),
    });
  } catch (error) {
    console.error("Update user error:", error);
    return sendUserError(res, error, "Unable to update user account.");
  }
};

export const deactivateUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    if (id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot deactivate your own account.",
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.isActive && user.role === "super_admin") {
      const activeAdmins = await User.countDocuments({
        role: "super_admin",
        isActive: true,
      });

      if (activeAdmins <= 1) {
        return res.status(400).json({
          success: false,
          message: "The last active super admin cannot be deactivated.",
        });
      }
    }

    user.isActive = false;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "User account deactivated. Historical records are preserved.",
      user: serializeUser(user),
    });
  } catch (error) {
    console.error("Deactivate user error:", error);
    return sendUserError(res, error, "Unable to deactivate user account.");
  }
};
