
import mongoose from "mongoose";
import crypto from "crypto";

import Order from "../models/Order.js";
import Patient from "../models/Patient.js";
import Test from "../models/Test.js";

const orderCreationRoles = [
  "super_admin",
  "lab_admin",
  "receptionist",
];

// CREATE ORDER
export const createOrder = async (req, res) => {
  try {
    if (!orderCreationRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to create orders.",
      });
    }

    const {
      patientId,
      testIds,
      discount = 0,
      amountPaid = 0,
      paymentMethod = "Cash",
      notes = "",
    } = req.body;

    // Validate patient ID
    if (!mongoose.isValidObjectId(patientId)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid patient.",
      });
    }

    // Validate selected tests
    if (!Array.isArray(testIds) || testIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one laboratory test.",
      });
    }

    if (
      testIds.some((id) => !mongoose.isValidObjectId(id)) ||
      new Set(testIds.map(String)).size !== testIds.length
    ) {
      return res.status(400).json({
        success: false,
        message: "Selected test IDs are invalid or duplicated.",
      });
    }

    const numericDiscount = Number(discount);
    const numericAmountPaid = Number(amountPaid);

    if (
      !Number.isFinite(numericDiscount) ||
      !Number.isFinite(numericAmountPaid) ||
      numericDiscount < 0 ||
      numericAmountPaid < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Discount and amount paid must be valid non-negative amounts.",
      });
    }

    const validPaymentMethods = [
      "Cash",
      "Card",
      "Bank Transfer",
      "Online",
      "Other",
    ];

    if (!validPaymentMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method.",
      });
    }

    // Find active patient
    const patient = await Patient.findOne({
      _id: patientId,
      isActive: true,
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found or inactive.",
      });
    }

    // Fetch active tests from database
    const tests = await Test.find({
      _id: { $in: testIds },
      isActive: true,
    });

    if (tests.length !== testIds.length) {
      return res.status(400).json({
        success: false,
        message: "One or more selected tests are unavailable or inactive.",
      });
    }

    // Build order items using database prices
    const items = tests.map((test) => ({
      test: test._id,
      testCode: test.testCode,
      testName: test.testName,
      category: test.category,
      specimen: test.specimen,
      price: test.price,
      itemStatus: "pending",
    }));

    const subtotal = items.reduce(
      (sum, item) => sum + item.price,
      0
    );

    const totalAmount = subtotal - numericDiscount;

    if (numericDiscount > subtotal) {
      return res.status(400).json({
        success: false,
        message: "Discount cannot exceed the subtotal.",
      });
    }

    if (numericAmountPaid > totalAmount) {
      return res.status(400).json({
        success: false,
        message: "Amount paid cannot exceed the total amount.",
      });
    }

    const paymentStatus =
      numericAmountPaid === 0
        ? "Unpaid"
        : numericAmountPaid === totalAmount
          ? "Paid"
          : "Partially Paid";

    // Generate unique order number
    const orderNumber = `LIS-${new Date().getFullYear()}-${crypto
      .randomBytes(4)
      .toString("hex")
      .toUpperCase()}`;

    const order = await Order.create({
      orderNumber,
      patient: patient._id,
      items,
      subtotal,
      discount: numericDiscount,
      totalAmount,
      amountPaid: numericAmountPaid,
      paymentMethod,
      paymentStatus,
      notes,
      createdBy: req.user._id,
    });

    const populatedOrder = await Order.findById(order._id)
      .populate("patient", "patientId fullName phone gender")
      .populate("createdBy", "fullName role");

    return res.status(201).json({
      success: true,
      message: "Test order created successfully.",
      order: populatedOrder,
    });
  } catch (error) {
    console.error("Create order error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An order with this number already exists. Please try again.",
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

    return res.status(500).json({
      success: false,
      message: "Unable to create test order.",
    });
  }
};

// GET ALL ORDERS
export const getOrders = async (req, res) => {
  try {
    const {
      search = "",
      status = "",
      paymentStatus = "",
      page = 1,
      limit = 10,
    } = req.query;

    const currentPage = Math.max(Number(page) || 1, 1);
    const pageLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);

    const filter = {};

    if (status) {
      filter.orderStatus = status;
    }

    if (paymentStatus) {
      filter.paymentStatus = paymentStatus;
    }

    if (search.trim()) {
      const escapedSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const matchingPatients = await Patient.find({
        $or: [
          { fullName: { $regex: escapedSearch, $options: "i" } },
          { patientId: { $regex: escapedSearch, $options: "i" } },
          { phone: { $regex: escapedSearch, $options: "i" } },
        ],
      }).select("_id");

      filter.$or = [
        { orderNumber: { $regex: escapedSearch, $options: "i" } },
        { patient: { $in: matchingPatients.map((p) => p._id) } },
      ];
    }

    const skip = (currentPage - 1) * pageLimit;

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate("patient", "patientId fullName phone")
        .populate("createdBy", "fullName role")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageLimit),
      Order.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page: currentPage,
      pages: Math.ceil(total / pageLimit),
      orders,
    });
  } catch (error) {
    console.error("Get orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders.",
    });
  }
};

// GET SINGLE ORDER
export const getOrderById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await Order.findById(req.params.id)
      .populate("patient", "patientId fullName phone email gender dateOfBirth")
      .populate("createdBy", "fullName role")
      .populate("items.test", "testCode testName category");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Get order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch order.",
    });
  }
};
