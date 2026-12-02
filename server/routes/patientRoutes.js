
import express from "express";

import {
  createPatient,
  getPatients,
  getPatientById,
  updatePatient,
} from "../controllers/patientController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

const patientManagementRoles = [
  "super_admin",
  "lab_admin",
  "receptionist",
];

// All patient routes require login
router.use(protect);

// View patients
router.get(
  "/",
  authorizeRoles(...patientManagementRoles),
  getPatients
);
router.get(
  "/:id",
  authorizeRoles(...patientManagementRoles),
  getPatientById
);

// Register patient
router.post(
  "/",
  authorizeRoles(...patientManagementRoles),
  createPatient
);

// Update patient
router.put(
  "/:id",
  authorizeRoles(...patientManagementRoles),
  updatePatient
);

export default router;