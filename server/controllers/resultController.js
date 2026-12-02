
import mongoose from "mongoose";

import Result from "../models/Result.js";
import Sample from "../models/Sample.js";
import Patient from "../models/Patient.js";

const entryRoles = [
  "super_admin",
  "lab_admin",
  "lab_technician",
];

const verificationRoles = [
  "super_admin",
  "lab_admin",
  "pathologist",
];

const validObjectId = (id) =>
  typeof id === "string" &&
  /^[a-fA-F0-9]{24}$/.test(id);

const hasRole = (user, roles) =>
  roles.includes(user?.role);

const sendResultError = (res, error, fallbackMessage) => {
  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "A result already exists for this sample.",
    });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: Object.values(error.errors || {})
        .map((validationError) => validationError.message)
        .join(" "),
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "One or more supplied values are invalid.",
    });
  }

  return res.status(500).json({
    success: false,
    message: error.message || fallbackMessage,
  });
};

// Calculate patient's age in completed years.
const calculateAge = (dateOfBirth) => {
  if (!dateOfBirth) return null;

  const today = new Date();
  const dob = new Date(dateOfBirth);

  let age = today.getFullYear() - dob.getFullYear();

  const monthDifference = today.getMonth() - dob.getMonth();

  if (
    monthDifference < 0 ||
    (monthDifference === 0 && today.getDate() < dob.getDate())
  ) {
    age--;
  }

  return age >= 0 ? age : null;
};

// Select the most suitable configured reference range.
const findReferenceRange = (parameter, gender, age) => {
  const ranges = parameter.referenceRanges || [];

  const matchingRanges = ranges.filter((range) => {
    const genderMatches =
      range.gender === "All" ||
      range.gender === gender;

    const minAgeMatches =
      range.minAge == null ||
      age == null ||
      age >= range.minAge;

    const maxAgeMatches =
      range.maxAge == null ||
      age == null ||
      age <= range.maxAge;

    return (
      genderMatches &&
      minAgeMatches &&
      maxAgeMatches
    );
  });

  // Prefer a gender-specific range over "All".
  return (
    matchingRanges.find((range) => range.gender === gender) ||
    matchingRanges.find((range) => range.gender === "All") ||
    null
  );
};

// Create a readable reference range and a result flag.
const evaluateParameter = (value, range) => {
  if (value === "" || value == null || !range) {
    return {
      referenceRange: range?.normalText || "",
      flag: "Not Evaluated",
    };
  }

  // Textual reference ranges are not automatically interpreted.
  if (
    range.normalText ||
    range.minValue == null ||
    range.maxValue == null
  ) {
    return {
      referenceRange:
        range.normalText ||
        (
          range.minValue != null && range.maxValue != null
            ? `${range.minValue} - ${range.maxValue}`
            : ""
        ),
      flag: "Not Evaluated",
    };
  }

  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return {
      referenceRange: `${range.minValue} - ${range.maxValue}`,
      flag: "Not Evaluated",
    };
  }

  let flag = "Normal";

  if (numericValue < range.minValue) {
    flag = "Low";
  } else if (numericValue > range.maxValue) {
    flag = "High";
  }

  return {
    referenceRange: `${range.minValue} - ${range.maxValue}`,
    flag,
  };
};

// =====================================================
// 1. GET SAMPLES READY FOR RESULT ENTRY
// GET /api/results/eligible-samples
// =====================================================

export const getEligibleSamples = async (req, res) => {
  try {
    if (!hasRole(req.user, entryRoles)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to access result entry.",
      });
    }

    const samples = await Sample.find({
      status: "Processing",
    })
      .populate("patient", "patientId fullName gender dateOfBirth")
      .populate("order", "orderNumber")
      .populate("test", "testCode testName parameters")
      .sort({ createdAt: -1 });

    const results = await Result.find({
      sample: { $in: samples.map((sample) => sample._id) },
    }).select("sample status");

    const resultMap = new Map(
      results.map((result) => [
        result.sample.toString(),
        result.status,
      ])
    );

    const eligibleSamples = samples.map((sample) => ({
      ...sample.toObject(),
      resultStatus:
        resultMap.get(sample._id.toString()) || "Not Entered",
    }));

    return res.status(200).json({
      success: true,
      samples: eligibleSamples,
    });
  } catch (error) {
    console.error("Get Eligible Samples Error:", error);

    return sendResultError(res, error, "Unable to fetch eligible samples.");
  }
};

// =====================================================
// 2. GET ALL RESULTS
// GET /api/results
// =====================================================

export const getResults = async (req, res) => {
  try {
    const {
      status = "all",
      search = "",
      page = 1,
      limit = 10,
    } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

    const filter = {};

    if (
      req.user.role === "receptionist" &&
      status !== "all" &&
      status !== "Verified"
    ) {
      return res.status(403).json({
        success: false,
        message: "Receptionists can only access verified results.",
      });
    }

    if (req.user.role === "receptionist") {
      filter.status = "Verified";
    }

    if (
      status !== "all" &&
      ["Draft", "Pending Verification", "Verified", "Rejected"].includes(status)
    ) {
      filter.status = status;
    }

    if (search.trim()) {
      const regex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      const matchingPatients = await Patient.find({
        $or: [
          { fullName: regex },
          { patientId: regex },
          { phone: regex },
        ],
      }).select("_id");

      filter.$or = [
        { sampleId: regex },
        { testName: regex },
        { patient: { $in: matchingPatients.map((p) => p._id) } },
      ];
    }

    const skip = (currentPage - 1) * pageSize;

    const [results, total] = await Promise.all([
      Result.find(filter)
        .populate("patient", "patientId fullName")
        .populate("sample", "sampleId status")
        .populate("order", "orderNumber")
        .populate("enteredBy", "fullName")
        .populate("verifiedBy", "fullName")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize),

      Result.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      results,
      pagination: {
        total,
        page: currentPage,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    console.error("Get Results Error:", error);

    return sendResultError(res, error, "Unable to fetch results.");
  }
};

// =====================================================
// 3. GET SINGLE RESULT
// GET /api/results/:id
// =====================================================

export const getResultById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid result ID.",
      });
    }

    const result = await Result.findById(id)
      .populate("patient")
      .populate("sample")
      .populate("order")
      .populate("test")
      .populate("enteredBy", "fullName email role")
      .populate("verifiedBy", "fullName email role")
      .populate("rejectedBy", "fullName email role")
      .populate("history.performedBy", "fullName role");

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Result not found.",
      });
    }

    return res.status(200).json({
      success: true,
      result,
    });
  } catch (error) {
    console.error("Get Result Details Error:", error);

    return sendResultError(res, error, "Unable to fetch result details.");
  }
};

// =====================================================
// 4. CREATE RESULT DRAFT
// POST /api/results
// =====================================================

export const createResult = async (req, res) => {
  try {
    if (!hasRole(req.user, entryRoles)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to enter results.",
      });
    }

    const { sampleId, parameters = [], notes = "" } = req.body;

    if (!validObjectId(sampleId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sample ID.",
      });
    }

    if (!Array.isArray(parameters)) {
      return res.status(400).json({
        success: false,
        message: "Parameters must be an array.",
      });
    }

    const sample = await Sample.findById(sampleId)
      .populate("patient")
      .populate("test");

    if (!sample) {
      return res.status(404).json({
        success: false,
        message: "Sample not found.",
      });
    }

    if (sample.status !== "Processing") {
      return res.status(400).json({
        success: false,
        message: "Only processing samples can have results entered.",
      });
    }

    if (!sample.test || !sample.patient) {
      return res.status(400).json({
        success: false,
        message: "Sample test or patient information is missing.",
      });
    }

    const existingResult = await Result.findOne({
      sample: sample._id,
    });

    if (existingResult) {
      return res.status(409).json({
        success: false,
        message: "A result record already exists for this sample. Open the existing result instead.",
        resultId: existingResult._id,
      });
    }

    const testParameters = sample.test.parameters || [];

    if (testParameters.length === 0) {
      return res.status(400).json({
        success: false,
        message: "This test has no configured parameters. Configure the test first.",
      });
    }

    const age = calculateAge(sample.patient.dateOfBirth);
    const gender = sample.patient.gender;

    const resultParameters = testParameters.map((testParameter) => {
      const submittedParameter = parameters.find(
        (item) =>
          item.parameterId === testParameter._id.toString() ||
          item.parameterCode === testParameter.parameterCode
      );

      const value =
        submittedParameter?.value == null
          ? ""
          : String(submittedParameter.value).trim();

      const range = findReferenceRange(
        testParameter,
        gender,
        age
      );

      const evaluation = evaluateParameter(value, range);

      return {
        parameterId: testParameter._id.toString(),
        parameterCode: testParameter.parameterCode || "",
        parameterName: testParameter.parameterName,
        value,
        unit: testParameter.unit || "",
        decimalPlaces: testParameter.decimalPlaces ?? 2,
        referenceRange: evaluation.referenceRange,
        flag: evaluation.flag,
      };
    });

    const result = await Result.create({
      sample: sample._id,
      order: sample.order,
      patient: sample.patient._id,
      test: sample.test._id,
      sampleId: sample.sampleId,
      testName: sample.test.testName,
      parameters: resultParameters,
      notes,
      status: "Draft",
      enteredBy: req.user._id,
      history: [
        {
          action: "Created",
          performedBy: req.user._id,
          notes: "Result draft created.",
        },
      ],
    });

    return res.status(201).json({
      success: true,
      message: "Result draft saved successfully.",
      result,
    });
  } catch (error) {
    console.error("Create Result Error:", error);

    return sendResultError(res, error, "Unable to save result.");
  }
};

// =====================================================
// 5. UPDATE DRAFT RESULT
// PUT /api/results/:id
// =====================================================

export const updateResult = async (req, res) => {
  try {
    if (!hasRole(req.user, entryRoles)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to update results.",
      });
    }

    const { id } = req.params;
    const { parameters = [], notes = "" } = req.body;

    if (!validObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid result ID.",
      });
    }

    if (!Array.isArray(parameters)) {
      return res.status(400).json({
        success: false,
        message: "Parameters must be an array.",
      });
    }

    const result = await Result.findById(id)
      .populate("patient")
      .populate("test");

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Result not found.",
      });
    }

    if (result.status !== "Draft" && result.status !== "Rejected") {
      return res.status(400).json({
        success: false,
        message: "Only draft or rejected results can be edited.",
      });
    }

    const sample = await Sample.findById(result.sample);

    if (!sample || sample.status !== "Processing") {
      return res.status(400).json({
        success: false,
        message: "The sample must be in Processing status.",
      });
    }

    const testParameters = result.test.parameters || [];
    const age = calculateAge(result.patient.dateOfBirth);
    const gender = result.patient.gender;

    result.parameters = testParameters.map((testParameter) => {
      const submittedParameter = parameters.find(
        (item) =>
          item.parameterId === testParameter._id.toString() ||
          item.parameterCode === testParameter.parameterCode
      );

      const value =
        submittedParameter?.value == null
          ? ""
          : String(submittedParameter.value).trim();

      const range = findReferenceRange(
        testParameter,
        gender,
        age
      );

      const evaluation = evaluateParameter(value, range);

      return {
        parameterId: testParameter._id.toString(),
        parameterCode: testParameter.parameterCode || "",
        parameterName: testParameter.parameterName,
        value,
        unit: testParameter.unit || "",
        decimalPlaces: testParameter.decimalPlaces ?? 2,
        referenceRange: evaluation.referenceRange,
        flag: evaluation.flag,
      };
    });

    result.notes = notes;
    result.status = "Draft";
    result.rejectionReason = "";
    result.rejectedBy = null;
    result.rejectedAt = null;

    result.history.push({
      action: "Updated",
      performedBy: req.user._id,
      notes: "Result draft updated.",
    });

    await result.save();

    return res.status(200).json({
      success: true,
      message: "Result draft updated successfully.",
      result,
    });
  } catch (error) {
    console.error("Update Result Error:", error);

    return sendResultError(res, error, "Unable to update result.");
  }
};

// =====================================================
// 6. SUBMIT RESULT FOR VERIFICATION
// PATCH /api/results/:id/submit
// =====================================================

export const submitResult = async (req, res) => {
  try {
    if (!hasRole(req.user, entryRoles)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to submit results.",
      });
    }

    const { id } = req.params;

    if (!validObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid result ID.",
      });
    }

    const result = await Result.findById(id);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Result not found.",
      });
    }

    if (result.status !== "Draft") {
      return res.status(400).json({
        success: false,
        message: "Only draft results can be submitted.",
      });
    }

    if (
      result.parameters.length === 0 ||
      result.parameters.some(
        (parameter) => !parameter.value.trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter values for all test parameters before submitting.",
      });
    }

    result.status = "Pending Verification";
    result.submittedAt = new Date();

    result.history.push({
      action: "Submitted",
      performedBy: req.user._id,
      notes: "Result submitted for pathologist verification.",
    });

    await result.save();

    return res.status(200).json({
      success: true,
      message: "Result submitted for verification.",
      result,
    });
  } catch (error) {
    console.error("Submit Result Error:", error);

    return sendResultError(res, error, "Unable to submit result.");
  }
};

// =====================================================
// 7. VERIFY RESULT
// PATCH /api/results/:id/verify
// =====================================================

export const verifyResult = async (req, res) => {
  try {
    if (!hasRole(req.user, verificationRoles)) {
      return res.status(403).json({
        success: false,
        message: "Only an authorized verifier can approve results.",
      });
    }

    const { id } = req.params;

    if (!validObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid result ID.",
      });
    }

    const result = await Result.findById(id);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Result not found.",
      });
    }

    if (result.status !== "Pending Verification") {
      return res.status(400).json({
        success: false,
        message: "Only submitted results can be verified.",
      });
    }

    if (result.enteredBy.toString() === req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "The person who entered the result cannot verify the same result.",
      });
    }

    result.status = "Verified";
    result.verifiedBy = req.user._id;
    result.verifiedAt = new Date();

    result.history.push({
      action: "Verified",
      performedBy: req.user._id,
      notes: "Result verified.",
    });

    await result.save();

    return res.status(200).json({
      success: true,
      message: "Result verified successfully.",
      result,
    });
  } catch (error) {
    console.error("Verify Result Error:", error);

    return sendResultError(res, error, "Unable to verify result.");
  }
};

// =====================================================
// 8. REJECT RESULT
// PATCH /api/results/:id/reject
// =====================================================

export const rejectResult = async (req, res) => {
  try {
    if (!hasRole(req.user, verificationRoles)) {
      return res.status(403).json({
        success: false,
        message: "Only an authorized verifier can reject results.",
      });
    }

    const { id } = req.params;
    const { rejectionReason } = req.body;

    if (!validObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid result ID.",
      });
    }

    if (
      !rejectionReason ||
      typeof rejectionReason !== "string" ||
      !rejectionReason.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "A rejection reason is required.",
      });
    }

    const result = await Result.findById(id);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Result not found.",
      });
    }

    if (result.status !== "Pending Verification") {
      return res.status(400).json({
        success: false,
        message: "Only submitted results can be rejected.",
      });
    }

    result.status = "Rejected";
    result.rejectionReason = rejectionReason.trim();
    result.rejectedBy = req.user._id;
    result.rejectedAt = new Date();

    result.history.push({
      action: "Rejected",
      performedBy: req.user._id,
      notes: rejectionReason.trim(),
    });

    await result.save();

    return res.status(200).json({
      success: true,
      message: "Result rejected. The technician can correct and resubmit it.",
      result,
    });
  } catch (error) {
    console.error("Reject Result Error:", error);

    return sendResultError(res, error, "Unable to reject result.");
  }
};
