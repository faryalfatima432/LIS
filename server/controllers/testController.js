
import mongoose from "mongoose";
import Test from "../models/Test.js";

const allowedRoles = ["super_admin", "lab_admin"];

const canManageTests = (req, res) => {
  if (!allowedRoles.includes(req.user.role)) {
    res.status(403).json({
      success: false,
      message: "You are not authorized to manage test catalog.",
    });
    return false;
  }

  return true;
};

// CREATE TEST
export const createTest = async (req, res) => {
  try {
    if (!canManageTests(req, res)) return;

    const {
      testCode,
      testName,
      category,
      specimen,
      price,
      parameters,
    } = req.body;

    if (
      !testCode?.trim() ||
      !testName?.trim() ||
      !category ||
      !specimen?.trim() ||
      price === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required test fields.",
      });
    }

    const normalizedCode = testCode.trim().toUpperCase();

    const existingTest = await Test.findOne({
      testCode: normalizedCode,
    });

    if (existingTest) {
      return res.status(409).json({
        success: false,
        message: "A test with this code already exists.",
      });
    }

    const test = await Test.create({
      ...req.body,
      testCode: normalizedCode,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Test created successfully.",
      test,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Test code already exists.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Create test error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create test.",
    });
  }
};

// GET ALL TESTS
export const getTests = async (req, res) => {
  try {
    const {
      search = "",
      category = "",
      page = 1,
      limit = 10,
      status = "active",
    } = req.query;

    const currentPage = Math.max(Number(page) || 1, 1);
    const pageLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);

    const filter = {};

    if (status === "active") {
      filter.isActive = true;
    } else if (status === "inactive") {
      filter.isActive = false;
    }

    if (category) {
      filter.category = category;
    }

    if (search.trim()) {
      const escapedSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { testName: { $regex: escapedSearch, $options: "i" } },
        { testCode: { $regex: escapedSearch, $options: "i" } },
        { specimen: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    const skip = (currentPage - 1) * pageLimit;

    const [tests, total] = await Promise.all([
      Test.find(filter)
        .populate("createdBy", "fullName role")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageLimit),
      Test.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page: currentPage,
      pages: Math.ceil(total / pageLimit),
      tests,
    });
  } catch (error) {
    console.error("Get tests error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch tests.",
    });
  }
};

// GET SINGLE TEST
export const getTestById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid test ID.",
      });
    }

    const test = await Test.findById(req.params.id).populate(
      "createdBy",
      "fullName role"
    );

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found.",
      });
    }

    return res.status(200).json({
      success: true,
      test,
    });
  } catch (error) {
    console.error("Get test error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch test.",
    });
  }
};

// UPDATE TEST
export const updateTest = async (req, res) => {
  try {
    if (!canManageTests(req, res)) return;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid test ID.",
      });
    }

    const allowedFields = [
      "testCode",
      "testName",
      "category",
      "department",
      "specimen",
      "container",
      "method",
      "price",
      "turnaroundTime",
      "description",
      "parameters",
      "isActive",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] =
          field === "testCode"
            ? String(req.body[field]).trim().toUpperCase()
            : req.body[field];
      }
    }

    if (updates.testCode) {
      const duplicate = await Test.findOne({
        testCode: updates.testCode,
        _id: { $ne: req.params.id },
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "Another test already uses this code.",
        });
      }
    }

    const test = await Test.findById(req.params.id);

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found.",
      });
    }

    Object.assign(test, updates);
    await test.save();

    return res.status(200).json({
      success: true,
      message: "Test updated successfully.",
      test,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Test code already exists.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Update test error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update test.",
    });
  }
};

// DEACTIVATE TEST
export const deactivateTest = async (req, res) => {
  try {
    if (!canManageTests(req, res)) return;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid test ID.",
      });
    }

    const test = await Test.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Test deactivated successfully.",
      test,
    });
  } catch (error) {
    console.error("Deactivate test error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to deactivate test.",
    });
  }
};
