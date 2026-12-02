
// import mongoose from "mongoose";
// import Sample from "../models/Sample.js";
// import Order from "../models/Order.js";

// const collectionRoles = [
//   "super_admin",
//   "lab_admin",
//   "phlebotomist",
// ];

// const receivingRoles = [
//   "super_admin",
//   "lab_admin",
//   "lab_technician",
// ];

// const sampleStatuses = [
//   "Pending",
//   "Collected",
//   "Received",
//   "Processing",
//   "Rejected",
// ];

// // Generate samples from an existing test order
// export const createSamplesFromOrder = async (req, res) => {
//   try {
//     if (!collectionRoles.includes(req.user.role)) {
//       return res.status(403).json({
//         success: false,
//         message: "You are not allowed to create samples.",
//       });
//     }

//     const { orderId } = req.body;

//     if (!mongoose.Types.ObjectId.isValid(orderId)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid order ID.",
//       });
//     }

//     const order = await Order.findById(orderId);

//     if (!order) {
//       return res.status(404).json({
//         success: false,
//         message: "Order not found.",
//       });
//     }

//     if (order.orderStatus === "Cancelled") {
//       return res.status(400).json({
//         success: false,
//         message: "Samples cannot be created for a cancelled order.",
//       });
//     }

//     const existingSamples = await Sample.find({ order: order._id })
//       .select("orderItem");

//     const existingItemIds = new Set(
//       existingSamples.map((sample) => String(sample.orderItem))
//     );

//     const samplesToCreate = order.items
//       .filter(
//         (item) =>
//           item.itemStatus !== "cancelled" &&
//           !existingItemIds.has(String(item._id))
//       )
//       .map((item) => ({
//         order: order._id,
//         patient: order.patient,
//         orderItem: item._id,
//         test: item.test,
//         testCode: item.testCode,
//         testName: item.testName,
//         specimen: item.specimen,
//         createdBy: req.user._id,
//       }));

//     if (samplesToCreate.length === 0) {
//       return res.status(200).json({
//         success: true,
//         message: "Samples already exist for all eligible order items.",
//         samples: [],
//       });
//     }

//     const samples = await Sample.insertMany(samplesToCreate);

//     return res.status(201).json({
//       success: true,
//       message: "Samples generated successfully.",
//       count: samples.length,
//       samples,
//     });
//   } catch (error) {
//     console.error("Create samples error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Unable to create samples.",
//       error: error.message,
//     });
//   }
// };

// // Get all samples with search and filters
// export const getSamples = async (req, res) => {
//   try {
//     const {
//       search = "",
//       status = "all",
//       page = 1,
//       limit = 10,
//     } = req.query;

//     const currentPage = Math.max(1, Number(page) || 1);
//     const perPage = Math.min(100, Math.max(1, Number(limit) || 10));

//     const filter = {};

//     if (status !== "all") {
//       if (!sampleStatuses.includes(status)) {
//         return res.status(400).json({
//           success: false,
//           message: "Invalid sample status.",
//         });
//       }

//       filter.status = status;
//     }

//     if (search.trim()) {
//       const escapedSearch = search.trim().replace(
//         /[.*+?^${}()|[\]\\]/g,
//         "\\$&"
//       );

//       const regex = new RegExp(escapedSearch, "i");

//       const matchingPatients = await mongoose.model("Patient").find({
//         $or: [
//           { fullName: regex },
//           { patientId: regex },
//           { phone: regex },
//         ],
//       }).select("_id");

//       const matchingOrders = await Order.find({
//         orderNumber: regex,
//       }).select("_id");

//       filter.$or = [
//         { sampleId: regex },
//         { testName: regex },
//         { testCode: regex },
//         { patient: { $in: matchingPatients.map((p) => p._id) } },
//         { order: { $in: matchingOrders.map((o) => o._id) } },
//       ];
//     }

//     const [samples, total] = await Promise.all([
//       Sample.find(filter)
//         .populate("patient", "fullName patientId phone")
//         .populate("order", "orderNumber")
//         .populate("collectedBy", "fullName")
//         .populate("receivedBy", "fullName")
//         .sort({ createdAt: -1 })
//         .skip((currentPage - 1) * perPage)
//         .limit(perPage),

//       Sample.countDocuments(filter),
//     ]);

//     return res.status(200).json({
//       success: true,
//       samples,
//       total,
//       page: currentPage,
//       pages: Math.ceil(total / perPage),
//     });
//   } catch (error) {
//     console.error("Get samples error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Unable to fetch samples.",
//     });
//   }
// };

// // Get one sample
// export const getSampleById = async (req, res) => {
//   try {
//     const { id } = req.params;

//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid sample ID.",
//       });
//     }

//     const sample = await Sample.findById(id)
//       .populate("patient")
//       .populate("order")
//       .populate("test")
//       .populate("collectedBy", "fullName email")
//       .populate("receivedBy", "fullName email")
//       .populate("createdBy", "fullName email");

//     if (!sample) {
//       return res.status(404).json({
//         success: false,
//         message: "Sample not found.",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       sample,
//     });
//   } catch (error) {
//     console.error("Get sample error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Unable to fetch sample details.",
//     });
//   }
// };

// // Record sample collection
// export const collectSample = async (req, res) => {
//   try {
//     if (!collectionRoles.includes(req.user.role)) {
//       return res.status(403).json({
//         success: false,
//         message: "You are not allowed to collect samples.",
//       });
//     }

//     const { id } = req.params;
//     const { notes = "" } = req.body;

//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid sample ID.",
//       });
//     }

//     const sample = await Sample.findById(id);

//     if (!sample) {
//       return res.status(404).json({
//         success: false,
//         message: "Sample not found.",
//       });
//     }

//     if (sample.status !== "Pending") {
//       return res.status(400).json({
//         success: false,
//         message: "Only pending samples can be collected.",
//       });
//     }

//     sample.status = "Collected";
//     sample.collectedBy = req.user._id;
//     sample.collectedAt = new Date();
//     sample.notes = notes;

//     await sample.save();

//     return res.status(200).json({
//       success: true,
//       message: "Sample collection recorded.",
//       sample,
//     });
//   } catch (error) {
//     console.error("Collect sample error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Unable to record sample collection.",
//     });
//   }
// };

// // Receive sample in the laboratory
// export const receiveSample = async (req, res) => {
//   try {
//     if (!receivingRoles.includes(req.user.role)) {
//       return res.status(403).json({
//         success: false,
//         message: "You are not allowed to receive samples.",
//       });
//     }

//     const { id } = req.params;

//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid sample ID.",
//       });
//     }

//     const sample = await Sample.findById(id);

//     if (!sample) {
//       return res.status(404).json({
//         success: false,
//         message: "Sample not found.",
//       });
//     }

//     if (sample.status !== "Collected") {
//       return res.status(400).json({
//         success: false,
//         message: "Only collected samples can be received.",
//       });
//     }

//     sample.status = "Received";
//     sample.receivedBy = req.user._id;
//     sample.receivedAt = new Date();

//     await sample.save();

//     return res.status(200).json({
//       success: true,
//       message: "Sample received successfully.",
//       sample,
//     });
//   } catch (error) {
//     console.error("Receive sample error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Unable to receive sample.",
//     });
//   }
// };

// // Mark sample as processing
// export const processSample = async (req, res) => {
//   try {
//     if (!receivingRoles.includes(req.user.role)) {
//       return res.status(403).json({
//         success: false,
//         message: "You are not allowed to process samples.",
//       });
//     }

//     const { id } = req.params;

//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid sample ID.",
//       });
//     }

//     const sample = await Sample.findById(id);

//     if (!sample) {
//       return res.status(404).json({
//         success: false,
//         message: "Sample not found.",
//       });
//     }

//     if (sample.status !== "Received") {
//       return res.status(400).json({
//         success: false,
//         message: "Only received samples can be processed.",
//       });
//     }

//     sample.status = "Processing";

//     await sample.save();

//     return res.status(200).json({
//       success: true,
//       message: "Sample moved to processing.",
//       sample,
//     });
//   } catch (error) {
//     console.error("Process sample error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Unable to process sample.",
//     });
//   }
// };

// // Reject a sample with a reason
// export const rejectSample = async (req, res) => {
//   try {
//     if (!receivingRoles.includes(req.user.role)) {
//       return res.status(403).json({
//         success: false,
//         message: "You are not allowed to reject samples.",
//       });
//     }

//     const { id } = req.params;
//     const { rejectionReason } = req.body;

//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid sample ID.",
//       });
//     }

//     if (!rejectionReason?.trim()) {
//       return res.status(400).json({
//         success: false,
//         message: "A rejection reason is required.",
//       });
//     }

//     const sample = await Sample.findById(id);

//     if (!sample) {
//       return res.status(404).json({
//         success: false,
//         message: "Sample not found.",
//       });
//     }

//     if (["Processing", "Rejected"].includes(sample.status)) {
//       return res.status(400).json({
//         success: false,
//         message: "This sample cannot be rejected in its current status.",
//       });
//     }

//     sample.status = "Rejected";
//     sample.rejectionReason = rejectionReason.trim();

//     await sample.save();

//     return res.status(200).json({
//       success: true,
//       message: "Sample rejected successfully.",
//       sample,
//     });
//   } catch (error) {
//     console.error("Reject sample error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Unable to reject sample.",
//     });
//   }
// };

import mongoose from "mongoose";

import Sample from "../models/Sample.js";
import Order from "../models/Order.js";
import Patient from "../models/Patient.js";

const collectionRoles = [
  "super_admin",
  "lab_admin",
  "phlebotomist",
];

const receivingRoles = [
  "super_admin",
  "lab_admin",
  "lab_technician",
];

const isValidObjectId = (id) =>
  typeof id === "string" && /^[a-fA-F0-9]{24}$/.test(id);

// Helper: check user role
const hasRole = (user, roles) => roles.includes(user?.role);

const sendSampleError = (res, error, fallbackMessage) => {
  const isDuplicateError =
    error.code === 11000 ||
    error.writeErrors?.some((writeError) => writeError.code === 11000);

  if (isDuplicateError) {
    return res.status(409).json({
      success: false,
      message: "A sample has already been generated for one or more tests in this order.",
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
    message: error.message || fallbackMessage,
  });
};

// =====================================================
// 1. GENERATE SAMPLES FROM AN ORDER
// POST /api/samples/generate
// =====================================================

export const createSamplesFromOrder = async (req, res) => {
  try {
    if (!hasRole(req.user, collectionRoles)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to generate samples.",
      });
    }

    const { orderId } = req.body;

    if (!orderId || typeof orderId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Please provide an Order ID or Order Number.",
      });
    }

    const searchValue = orderId.trim();

    if (!searchValue) {
      return res.status(400).json({
        success: false,
        message: "Order ID cannot be empty.",
      });
    }

    // First search by MongoDB ID, if it has a valid format.
    let order = null;

    if (isValidObjectId(searchValue)) {
      order = await Order.findById(searchValue);
    }

    // If not found, search by readable Order Number.
    if (!order) {
      order = await Order.findOne({
        orderNumber: searchValue.toUpperCase(),
      });
    }

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found. Check the Order ID or Order Number.",
      });
    }

    if (order.orderStatus === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cannot generate samples for a cancelled order.",
      });
    }

    if (!order.patient) {
      return res.status(400).json({
        success: false,
        message: "This order does not have an associated patient.",
      });
    }

    if (!order.items || order.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "This order does not contain any tests.",
      });
    }

    // Find samples that already exist for this order.
    const existingSamples = await Sample.find({
      order: order._id,
    }).select("orderItem");

    const existingItemIds = new Set(
      existingSamples.map((sample) =>
        sample.orderItem.toString()
      )
    );

    // Generate samples only for eligible order items.
    const eligibleItems = order.items.filter((item) => {
      const itemId = item._id?.toString();

      return (
        itemId &&
        item.itemStatus !== "cancelled" &&
        !existingItemIds.has(itemId)
      );
    });

    if (eligibleItems.length === 0) {
      return res.status(400).json({
        success: false,
        message:
          "Samples have already been generated for all eligible tests in this order.",
      });
    }

    const sampleDocuments = eligibleItems.map((item) => ({
      order: order._id,
      patient: order.patient,
      orderItem: item._id,
      test: item.test,
      testCode: item.testCode,
      testName: item.testName,
      specimen: item.specimen,
      container: item.container || "",
      createdBy: req.user._id,
    }));

    // Sample.create runs document validation and middleware.
    const samples = await Sample.create(sampleDocuments);

    return res.status(201).json({
      success: true,
      message: `${samples.length} sample(s) generated successfully.`,
      count: samples.length,
      samples,
    });
  } catch (error) {
    console.error("Generate Samples Error:", error);

    if (
      error.code === 11000 ||
      error.writeErrors?.some((writeError) => writeError.code === 11000)
    ) {
      return res.status(409).json({
        success: false,
        message: "A sample has already been generated for one or more tests in this order.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to generate samples.",
    });
  }
};

// =====================================================
// 2. GET ALL SAMPLES
// GET /api/samples
// =====================================================

export const getSamples = async (req, res) => {
  try {
    const {
      search = "",
      status = "all",
      page = 1,
      limit = 10,
    } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

    const filter = {};

    if (
      status !== "all" &&
      ["Pending", "Collected", "Received", "Processing", "Rejected"].includes(status)
    ) {
      filter.status = status;
    }

    if (search.trim()) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      const matchingPatients = await Patient.find({
        $or: [
          { fullName: searchRegex },
          { patientId: searchRegex },
          { phone: searchRegex },
        ],
      }).select("_id");

      const matchingOrders = await Order.find({
        orderNumber: searchRegex,
      }).select("_id");

      filter.$or = [
        { sampleId: searchRegex },
        { testName: searchRegex },
        { testCode: searchRegex },
        { patient: { $in: matchingPatients.map((p) => p._id) } },
        { order: { $in: matchingOrders.map((o) => o._id) } },
      ];
    }

    const skip = (currentPage - 1) * pageSize;

    const [samples, total] = await Promise.all([
      Sample.find(filter)
        .populate("patient", "patientId fullName phone gender")
        .populate("order", "orderNumber orderStatus")
        .populate("collectedBy", "fullName")
        .populate("receivedBy", "fullName")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize),

      Sample.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      samples,
      pagination: {
        total,
        page: currentPage,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    console.error("Get Samples Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch samples.",
    });
  }
};

// =====================================================
// 3. GET SINGLE SAMPLE
// GET /api/samples/:id
// =====================================================

export const getSampleById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sample ID.",
      });
    }

    const sample = await Sample.findById(id)
      .populate("patient")
      .populate("order")
      .populate("test")
      .populate("collectedBy", "fullName email role")
      .populate("receivedBy", "fullName email role")
      .populate("createdBy", "fullName email");

    if (!sample) {
      return res.status(404).json({
        success: false,
        message: "Sample not found.",
      });
    }

    return res.status(200).json({
      success: true,
      sample,
    });
  } catch (error) {
    console.error("Get Sample Details Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch sample details.",
    });
  }
};

// =====================================================
// 4. COLLECT SAMPLE
// PATCH /api/samples/:id/collect
// =====================================================

export const collectSample = async (req, res) => {
  try {
    if (!hasRole(req.user, collectionRoles)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to collect samples.",
      });
    }

    const { id } = req.params;
    const { notes = "" } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sample ID.",
      });
    }

    const sample = await Sample.findById(id);

    if (!sample) {
      return res.status(404).json({
        success: false,
        message: "Sample not found.",
      });
    }

    if (sample.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending samples can be collected.",
      });
    }

    sample.status = "Collected";
    sample.collectedBy = req.user._id;
    sample.collectedAt = new Date();
    sample.notes = notes;

    await sample.save();

    return res.status(200).json({
      success: true,
      message: "Sample collected successfully.",
      sample,
    });
  } catch (error) {
    console.error("Collect Sample Error:", error);

    return sendSampleError(res, error, "Failed to collect sample.");
  }
};

// =====================================================
// 5. RECEIVE SAMPLE
// PATCH /api/samples/:id/receive
// =====================================================

export const receiveSample = async (req, res) => {
  try {
    if (!hasRole(req.user, receivingRoles)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to receive samples.",
      });
    }

    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sample ID.",
      });
    }

    const sample = await Sample.findById(id);

    if (!sample) {
      return res.status(404).json({
        success: false,
        message: "Sample not found.",
      });
    }

    if (sample.status !== "Collected") {
      return res.status(400).json({
        success: false,
        message: "Only collected samples can be received.",
      });
    }

    sample.status = "Received";
    sample.receivedBy = req.user._id;
    sample.receivedAt = new Date();

    await sample.save();

    return res.status(200).json({
      success: true,
      message: "Sample received successfully.",
      sample,
    });
  } catch (error) {
    console.error("Receive Sample Error:", error);

    return sendSampleError(res, error, "Failed to receive sample.");
  }
};

// =====================================================
// 6. PROCESS SAMPLE
// PATCH /api/samples/:id/process
// =====================================================

export const processSample = async (req, res) => {
  try {
    if (!hasRole(req.user, receivingRoles)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to process samples.",
      });
    }

    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sample ID.",
      });
    }

    const sample = await Sample.findById(id);

    if (!sample) {
      return res.status(404).json({
        success: false,
        message: "Sample not found.",
      });
    }

    if (sample.status !== "Received") {
      return res.status(400).json({
        success: false,
        message: "Only received samples can be processed.",
      });
    }

    sample.status = "Processing";

    await sample.save();

    return res.status(200).json({
      success: true,
      message: "Sample moved to processing successfully.",
      sample,
    });
  } catch (error) {
    console.error("Process Sample Error:", error);

    return sendSampleError(res, error, "Failed to process sample.");
  }
};

// =====================================================
// 7. REJECT SAMPLE
// PATCH /api/samples/:id/reject
// =====================================================

export const rejectSample = async (req, res) => {
  try {
    if (!hasRole(req.user, receivingRoles)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to reject samples.",
      });
    }

    const { id } = req.params;
    const { rejectionReason } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sample ID.",
      });
    }

    if (!rejectionReason || !rejectionReason.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a rejection reason.",
      });
    }

    const sample = await Sample.findById(id);

    if (!sample) {
      return res.status(404).json({
        success: false,
        message: "Sample not found.",
      });
    }

    if (!["Pending", "Collected", "Received"].includes(sample.status)) {
      return res.status(400).json({
        success: false,
        message: "This sample cannot be rejected at its current stage.",
      });
    }

    sample.status = "Rejected";
    sample.rejectionReason = rejectionReason.trim();

    await sample.save();

    return res.status(200).json({
      success: true,
      message: "Sample rejected successfully.",
      sample,
    });
  } catch (error) {
    console.error("Reject Sample Error:", error);

    return sendSampleError(res, error, "Failed to reject sample.");
  }
};
