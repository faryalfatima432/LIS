import express from "express";

import {
  createSamplesFromOrder,
  getSamples,
  getSampleById,
  collectSample,
  receiveSample,
  processSample,
  rejectSample,
} from "../controllers/sampleController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();
const sampleViewRoles = [
  "super_admin",
  "lab_admin",
  "lab_technician",
  "phlebotomist",
];

router.use(protect);

router.post("/generate", createSamplesFromOrder);

router.get("/", authorizeRoles(...sampleViewRoles), getSamples);
router.get("/:id", authorizeRoles(...sampleViewRoles), getSampleById);

router.patch("/:id/collect", collectSample);
router.patch("/:id/receive", receiveSample);
router.patch("/:id/process", processSample);
router.patch("/:id/reject", rejectSample);

export default router;