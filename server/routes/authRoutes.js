
import express from "express";
import {
  loginUser,
  getMe,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { updateMyProfile } from "../controllers/userController.js";

const router = express.Router();

router.post("/login", loginUser);
router.get("/me", protect, getMe);
router.put("/me", protect, updateMyProfile);

export default router;
