
import express from "express";

import {
  createOrder,
  getOrders,
  getOrderById,
} from "../controllers/orderController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();
const orderRoles = ["super_admin", "lab_admin", "receptionist"];

router.use(protect);
router.use(authorizeRoles(...orderRoles));

router.get("/", getOrders);
router.get("/:id", getOrderById);
router.post("/", createOrder);

export default router;
