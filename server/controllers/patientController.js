
import Patient from "../models/Patient.js";
import crypto from "crypto";

// Generate a unique patient ID
const generatePatientId = () => {
  const year = new Date().getFullYear();
  const uniqueCode = crypto.randomBytes(4).toString("hex").toUpperCase();

  return `LIS-${year}-${uniqueCode}`;
};

// REGISTER PATIENT
export const createPatient = async (req, res, next) => {
  try {
    const {
      fullName,
      dateOfBirth,
      gender,
      phone,
      email,
      bloodGroup,
      address,
      emergencyContact,
    } = req.body;

    if (!fullName || !dateOfBirth || !gender || !phone) {
      return res.status(400).json({
        success: false,
        message: "Name, date of birth, gender and phone are required",
      });
    }

    const dob = new Date(dateOfBirth);

    if (Number.isNaN(dob.getTime()) || dob > new Date()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid date of birth",
      });
    }

    const patient = await Patient.create({
      patientId: generatePatientId(),
      fullName,
      dateOfBirth: dob,
      gender,
      phone,
      email,
      bloodGroup,
      address,
      emergencyContact,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Patient registered successfully",
      patient,
    });
  } catch (error) {
    next(error);
  }
};

// GET ALL PATIENTS WITH SEARCH
export const getPatients = async (req, res, next) => {
  try {
    const { search = "", page = 1, limit = 10 } = req.query;

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(limit) || 10));

    const filter = { isActive: true };

    if (search.trim()) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { patientId: searchRegex },
        { fullName: searchRegex },
        { phone: searchRegex },
      ];
    }

    const [patients, total] = await Promise.all([
      Patient.find(filter)
        .populate("createdBy", "fullName role")
        .sort({ createdAt: -1 })
        .skip((pageNumber - 1) * pageSize)
        .limit(pageSize),

      Patient.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      total,
      page: pageNumber,
      pages: Math.ceil(total / pageSize),
      patients,
    });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE PATIENT
export const getPatientById = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({
      _id: req.params.id,
      isActive: true,
    }).populate("createdBy", "fullName role");

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    res.status(200).json({
      success: true,
      patient,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE PATIENT
export const updatePatient = async (req, res, next) => {
  try {
    const allowedFields = [
      "fullName",
      "dateOfBirth",
      "gender",
      "phone",
      "email",
      "bloodGroup",
      "address",
      "emergencyContact",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.dateOfBirth !== undefined) {
      const dob = new Date(updates.dateOfBirth);

      if (Number.isNaN(dob.getTime()) || dob > new Date()) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid date of birth",
        });
      }

      updates.dateOfBirth = dob;
    }

    const patient = await Patient.findOneAndUpdate(
      { _id: req.params.id, isActive: true },
      updates,
      { new: true, runValidators: true }
    );

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Patient updated successfully",
      patient,
    });
  } catch (error) {
    next(error);
  }
};
