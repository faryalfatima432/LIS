
import express from "express";

import {
  getEligibleSamples,
  getResults,
  getResultById,
  createResult,
  updateResult,
  submitResult,
  verifyResult,
  rejectResult,
} from "../controllers/resultController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();
const resultViewRoles = [
  "super_admin",
  "lab_admin",
  "lab_technician",
  "pathologist",
];
const resultListRoles = [...resultViewRoles, "receptionist"];
const resultEntryRoles = ["super_admin", "lab_admin", "lab_technician"];

router.use(protect);

// Samples ready for result entry
router.get(
  "/eligible-samples",
  authorizeRoles(...resultEntryRoles),
  getEligibleSamples
);

// Result records
router.get("/", authorizeRoles(...resultListRoles), getResults);
router.get("/:id", authorizeRoles(...resultViewRoles), getResultById);

// Enter and update results
router.post("/", createResult);
router.put("/:id", updateResult);

// Result workflow
router.patch("/:id/submit", submitResult);
router.patch("/:id/verify", verifyResult);
router.patch("/:id/reject", rejectResult);

export default router;
