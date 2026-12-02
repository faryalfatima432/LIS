
import express from "express";

import {
  createTest,
  getTests,
  getTestById,
  updateTest,
  deactivateTest,
} from "../controllers/testController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();
const testViewRoles = [
  "super_admin",
  "lab_admin",
  "receptionist",
  "lab_technician",
  "pathologist",
];

// Catalog access is limited to roles that order, process, or review tests.
router.use(protect);
router.use(authorizeRoles(...testViewRoles));

router.get("/", getTests);
router.get("/:id", getTestById);
router.post("/", createTest);
router.put("/:id", updateTest);
router.patch("/:id/deactivate", deactivateTest);

export default router;
