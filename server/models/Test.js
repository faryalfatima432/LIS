
import mongoose from "mongoose";

const referenceRangeSchema = new mongoose.Schema(
  {
    gender: {
      type: String,
      enum: ["Male", "Female", "Other", "All"],
      default: "All",
    },
    minAge: {
      type: Number,
      default: 0,
      min: 0,
      max: [150, "Minimum reference age cannot exceed 150 years."],
    },
    maxAge: {
      type: Number,
      default: null,
      min: 0,
      max: [150, "Maximum reference age cannot exceed 150 years."],
    },
    minValue: {
      type: Number,
      default: null,
      validate: {
        validator: (value) => value == null || Number.isFinite(value),
        message: "Minimum reference value must be finite.",
      },
    },
    maxValue: {
      type: Number,
      default: null,
      validate: {
        validator: (value) => value == null || Number.isFinite(value),
        message: "Maximum reference value must be finite.",
      },
    },
    normalText: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: false }
);

referenceRangeSchema.pre("validate", function () {
  if (this.maxAge != null && this.maxAge < this.minAge) {
    this.invalidate("maxAge", "Maximum age must be greater than or equal to minimum age.");
  }

  if (
    this.minValue != null &&
    this.maxValue != null &&
    this.minValue > this.maxValue
  ) {
    this.invalidate("maxValue", "Maximum reference value must be greater than or equal to minimum value.");
  }
});

const parameterSchema = new mongoose.Schema(
  {
    parameterCode: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: [30, "Parameter code cannot exceed 30 characters."],
      match: [/^[A-Z0-9_-]*$/, "Parameter code contains invalid characters."],
    },
    parameterName: {
      type: String,
      required: true,
      trim: true,
      minlength: [1, "Parameter name cannot be empty."],
      maxlength: [100, "Parameter name cannot exceed 100 characters."],
    },
    unit: {
      type: String,
      trim: true,
      default: "",
      maxlength: [30, "Unit cannot exceed 30 characters."],
    },
    decimalPlaces: {
      type: Number,
      default: 2,
      min: 0,
      max: 6,
    },
    referenceRanges: {
      type: [referenceRangeSchema],
      default: [],
    },
  },
  { _id: true }
);

const testSchema = new mongoose.Schema(
  {
    testCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      minlength: [2, "Test code must be at least 2 characters."],
      maxlength: [30, "Test code cannot exceed 30 characters."],
      match: [/^[A-Z0-9][A-Z0-9_-]*$/, "Test code contains invalid characters."],
      index: true,
    },
    testName: {
      type: String,
      required: true,
      trim: true,
      minlength: [2, "Test name must be at least 2 characters."],
      maxlength: [120, "Test name cannot exceed 120 characters."],
      index: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        "CBC",
        "Biochemistry",
        "Urine",
        "Immunoassay",
        "Microbiology",
        "Serology",
        "Other",
      ],
    },
    department: {
      type: String,
      trim: true,
      default: "",
      maxlength: [80, "Department cannot exceed 80 characters."],
    },
    specimen: {
      type: String,
      required: true,
      trim: true,
      maxlength: [80, "Specimen cannot exceed 80 characters."],
    },
    container: {
      type: String,
      trim: true,
      default: "",
      maxlength: [80, "Container cannot exceed 80 characters."],
    },
    method: {
      type: String,
      trim: true,
      default: "",
      maxlength: [120, "Method cannot exceed 120 characters."],
    },
    price: {
      type: Number,
      required: true,
      min: 0,
      max: [100000000, "Test price is above the allowed limit."],
    },
    turnaroundTime: {
      type: Number,
      default: 24,
      min: [1, "Turnaround time must be at least one hour."],
      max: [8760, "Turnaround time cannot exceed one year."],
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [1000, "Description cannot exceed 1000 characters."],
    },
    parameters: {
      type: [parameterSchema],
      default: [],
      validate: [
        {
          validator: (parameters) => parameters.length > 0,
          message: "A test must have at least one reportable parameter.",
        },
        {
          validator: (parameters) => {
            const names = parameters.map((item) =>
              (item.parameterName || "").trim().toLowerCase()
            );
            const codes = parameters
              .map((item) => (item.parameterCode || "").trim().toUpperCase())
              .filter(Boolean);

            return (
              new Set(names).size === names.length &&
              new Set(codes).size === codes.length
            );
          },
          message: "Parameter names and non-empty codes must be unique within a test.",
        },
      ],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

testSchema.index({ testName: "text", testCode: "text" });

testSchema.pre("validate", function () {
  if (this.testName && !this.testName.trim()) {
    this.invalidate("testName", "Test name cannot be empty.");
  }
});

const Test = mongoose.model("Test", testSchema);

export default Test;
