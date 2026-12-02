
import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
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
    category: {
      type: String,
      required: true,
      trim: true,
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
    specimen: {
      type: String,
      required: true,
      trim: true,
      maxlength: [80, "Specimen cannot exceed 80 characters."],
    },
    price: {
      type: Number,
      required: true,
      min: 0,
      max: [100000000, "Test price is above the allowed limit."],
    },
    itemStatus: {
      type: String,
      enum: ["pending", "in_progress", "completed", "cancelled"],
      default: "pending",
    },
  },
  { _id: true }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      match: [/^LIS-\d{4}-[A-F0-9]{8}$/, "Order number format is invalid."],
      index: true,
    },

    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
      index: true,
    },

    items: {
      type: [orderItemSchema],
      validate: {
        validator: (items) => items.length > 0,
        message: "An order must contain at least one test.",
      },
    },

    subtotal: {
      type: Number,
      required: true,
      min: 0,
      max: [1000000000, "Subtotal is above the allowed limit."],
    },

    discount: {
      type: Number,
      default: 0,
      min: 0,
      max: [1000000000, "Discount is above the allowed limit."],
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
      max: [1000000000, "Total amount is above the allowed limit."],
    },

    amountPaid: {
      type: Number,
      default: 0,
      min: 0,
      max: [1000000000, "Amount paid is above the allowed limit."],
    },

    paymentMethod: {
      type: String,
      enum: ["Cash", "Card", "Bank Transfer", "Online", "Other"],
      default: "Cash",
    },

    paymentStatus: {
      type: String,
      enum: ["Unpaid", "Partially Paid", "Paid", "Refunded"],
      default: "Unpaid",
    },

    orderStatus: {
      type: String,
      enum: ["Pending", "In Progress", "Completed", "Cancelled"],
      default: "Pending",
    },

    notes: {
      type: String,
      trim: true,
      default: "",
      maxlength: [1000, "Order notes cannot exceed 1000 characters."],
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

orderSchema.index({ createdAt: -1 });

orderSchema.pre("validate", function () {
  const itemTotal = this.items.reduce(
    (total, item) => total + (Number(item.price) || 0),
    0
  );

  if (
    Number.isFinite(this.subtotal) &&
    Math.abs(this.subtotal - itemTotal) > 0.01
  ) {
    this.invalidate("subtotal", "Subtotal must equal the sum of the order item prices.");
  }

  if (this.discount > this.subtotal) {
    this.invalidate("discount", "Discount cannot exceed the subtotal.");
  }

  if (
    Number.isFinite(this.subtotal) &&
    Number.isFinite(this.discount) &&
    Number.isFinite(this.totalAmount) &&
    Math.abs(this.totalAmount - (this.subtotal - this.discount)) > 0.01
  ) {
    this.invalidate("totalAmount", "Total amount must equal subtotal minus discount.");
  }

  if (this.amountPaid > this.totalAmount) {
    this.invalidate("amountPaid", "Amount paid cannot exceed the total amount.");
  }

  const expectedPaymentStatus =
    this.amountPaid === 0
      ? "Unpaid"
      : this.amountPaid === this.totalAmount
        ? "Paid"
        : "Partially Paid";

  if (
    this.paymentStatus !== "Refunded" &&
    this.paymentStatus !== expectedPaymentStatus
  ) {
    this.invalidate("paymentStatus", "Payment status does not match the amount paid.");
  }
});

const Order = mongoose.model("Order", orderSchema);

export default Order;
