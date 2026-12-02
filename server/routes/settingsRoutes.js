
import express from "express";

import {
  getSettings,
  updateSettings,
} from "../controllers/settingsController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// All settings endpoints require login
router.use(protect);

// Only administrators can view settings.
router.get(
  "/",
  authorizeRoles("super_admin", "lab_admin"),
  getSettings
);

// Only administrators can update settings
router.put(
  "/",
  authorizeRoles("super_admin", "lab_admin"),
  updateSettings
);

export default router;
