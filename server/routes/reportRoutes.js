
import express from "express";

import {
  downloadResultReport,
} from "../controllers/reportController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

// Authorized laboratory staff can download verified reports
router.get(
  "/:resultId/pdf",
  authorizeRoles(
    "super_admin",
    "lab_admin",
    "lab_technician",
    "pathologist",
    "receptionist"
  ),
  downloadResultReport
);

export default router;
