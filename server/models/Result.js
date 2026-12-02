
import mongoose from "mongoose";

const resultParameterSchema = new mongoose.Schema(
  {
    parameterId: {
      type: String,
      default: "",
      trim: true,
      maxlength: [24, "Parameter ID is invalid."],
      match: [/^(|[a-fA-F0-9]{24})$/, "Parameter ID is invalid."],
    },
    parameterCode: {
      type: String,
      default: "",
      trim: true,
      uppercase: true,
      maxlength: [30, "Parameter code cannot exceed 30 characters."],
    },
    parameterName: {
      type: String,
      required: true,
      trim: true,
      minlength: [1, "Parameter name cannot be empty."],
      maxlength: [100, "Parameter name cannot exceed 100 characters."],
    },
    value: {
      type: String,
      default: "",
      trim: true,
      maxlength: [2000, "Result value cannot exceed 2000 characters."],
    },
    unit: {
      type: String,
      default: "",
      trim: true,
      maxlength: [30, "Unit cannot exceed 30 characters."],
    },
    decimalPlaces: {
      type: Number,
      default: 2,
      min: 0,
      max: 6,
    },
    referenceRange: {
      type: String,
      default: "",
      trim: true,
      maxlength: [100, "Reference range cannot exceed 100 characters."],
    },
    flag: {
      type: String,
      enum: ["Low", "Normal", "High", "Not Evaluated"],
      default: "Not Evaluated",
    },
  },
  { _id: true }
);

const resultHistorySchema = new mongoose.Schema(
  {
    action: {
      type: String,
      enum: ["Created", "Updated", "Submitted", "Verified", "Rejected"],
      required: true,
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    performedAt: {
      type: Date,
      default: Date.now,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
      maxlength: [1000, "History notes cannot exceed 1000 characters."],
    },
  },
  { _id: false }
);

const resultSchema = new mongoose.Schema(
  {
    sample: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Sample",
      required: true,
      unique: true,
      index: true,
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },
    test: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Test",
      required: true,
    },
    sampleId: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      match: [/^SMP-\d{4}-[A-F0-9]{8}$/, "Sample ID format is invalid."],
    },
    testName: {
      type: String,
      required: true,
      trim: true,
      minlength: [2, "Test name must be at least 2 characters."],
      maxlength: [120, "Test name cannot exceed 120 characters."],
    },
    parameters: {
      type: [resultParameterSchema],
      default: [],
      validate: [
        {
          validator: (parameters) => parameters.length > 0,
          message: "A result must contain at least one test parameter.",
        },
        {
          validator: (parameters) => {
            const ids = parameters
              .map((parameter) => parameter.parameterId)
              .filter(Boolean);

            return new Set(ids).size === ids.length;
          },
          message: "A result cannot contain duplicate parameters.",
        },
      ],
    },
    notes: {
      type: String,
      default: "",
      trim: true,
      maxlength: [1000, "Result notes cannot exceed 1000 characters."],
    },
    status: {
      type: String,
      enum: ["Draft", "Pending Verification", "Verified", "Rejected"],
      default: "Draft",
      index: true,
    },
    enteredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    submittedAt: {
      type: Date,
      default: null,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    rejectedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    rejectedAt: {
      type: Date,
      default: null,
    },
    rejectionReason: {
      type: String,
      default: "",
      trim: true,
      maxlength: [500, "Rejection reason cannot exceed 500 characters."],
    },
    history: {
      type: [resultHistorySchema],
      default: [],
    },
  },
  { timestamps: true }
);

resultSchema.index({ createdAt: -1 });
resultSchema.index({ status: 1, createdAt: -1 });

resultSchema.pre("validate", function () {
  if (
    ["Pending Verification", "Verified", "Rejected"].includes(this.status) &&
    !this.submittedAt
  ) {
    this.invalidate("submittedAt", "Submitted results must include a submission time.");
  }

  if (this.status === "Verified" && (!this.verifiedBy || !this.verifiedAt)) {
    this.invalidate("verifiedAt", "Verified results must include verifier and verification time.");
  }

  if (this.status === "Rejected" && (!this.rejectedBy || !this.rejectedAt)) {
    this.invalidate("rejectedAt", "Rejected results must include reviewer and rejection time.");
  }

  if (
    this.status === "Rejected" &&
    !(this.rejectionReason || "").trim()
  ) {
    this.invalidate("rejectionReason", "Rejected results must include a reason.");
  }
});

const Result = mongoose.model("Result", resultSchema);

export default Result;
