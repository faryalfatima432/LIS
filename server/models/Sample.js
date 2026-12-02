
import mongoose from "mongoose";
import crypto from "crypto";

const sampleSchema = new mongoose.Schema(
  {
    sampleId: {
      type: String,
      unique: true,
      required: true,
      trim: true,
      uppercase: true,
      match: [/^SMP-\d{4}-[A-F0-9]{8}$/, "Sample ID format is invalid."],
      index: true,
    },

    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },

    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
      index: true,
    },

    orderItem: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },

    test: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Test",
      required: true,
    },

    testCode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      maxlength: [30, "Test code cannot exceed 30 characters."],
    },

    testName: {
      type: String,
      required: true,
      trim: true,
      minlength: [2, "Test name must be at least 2 characters."],
      maxlength: [120, "Test name cannot exceed 120 characters."],
    },

    specimen: {
      type: String,
      required: true,
      trim: true,
      minlength: [1, "Specimen cannot be empty."],
      maxlength: [80, "Specimen cannot exceed 80 characters."],
    },

    container: {
      type: String,
      default: "",
      trim: true,
      maxlength: [80, "Container cannot exceed 80 characters."],
    },

    status: {
      type: String,
      enum: [
        "Pending",
        "Collected",
        "Received",
        "Processing",
        "Rejected",
      ],
      default: "Pending",
      index: true,
    },

    collectedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    collectedAt: {
      type: Date,
      default: null,
    },

    receivedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    receivedAt: {
      type: Date,
      default: null,
    },

    rejectionReason: {
      type: String,
      trim: true,
      default: "",
      maxlength: [500, "Rejection reason cannot exceed 500 characters."],
    },

    notes: {
      type: String,
      trim: true,
      default: "",
      maxlength: [1000, "Sample notes cannot exceed 1000 characters."],
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

// One sample record per test item in an order.
sampleSchema.index(
  { order: 1, orderItem: 1 },
  { unique: true }
);

sampleSchema.pre("validate", function (next) {
  if (!this.sampleId) {
    const year = new Date().getFullYear();
    const random = crypto.randomBytes(4).toString("hex").toUpperCase();

    this.sampleId = `SMP-${year}-${random}`;
  }

  next();
});

sampleSchema.pre("validate", function () {
  if (
    ["Collected", "Received", "Processing"].includes(this.status) &&
    (!this.collectedBy || !this.collectedAt)
  ) {
    this.invalidate("collectedAt", "Collected samples must record who collected them and when.");
  }

  if (
    ["Received", "Processing"].includes(this.status) &&
    (!this.receivedBy || !this.receivedAt)
  ) {
    this.invalidate("receivedAt", "Received samples must record who received them and when.");
  }

  if (
    this.collectedAt &&
    this.receivedAt &&
    this.receivedAt < this.collectedAt
  ) {
    this.invalidate("receivedAt", "A sample cannot be received before it was collected.");
  }

  if (
    this.status === "Rejected" &&
    !(this.rejectionReason || "").trim()
  ) {
    this.invalidate("rejectionReason", "Rejected samples must include a reason.");
  }
});

const Sample = mongoose.model("Sample", sampleSchema);

export default Sample;
