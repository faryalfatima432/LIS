
import Settings from "../models/Settings.js";

const defaultSettings = {
  singletonKey: "main",
  laboratoryName: "My Laboratory",
  registrationNumber: "",
  phone: "",
  email: "",
  address: "",
  reportFooter: "Thank you for choosing our laboratory.",
  reportDisclaimer:
    "Please consult your healthcare provider for interpretation of results.",
  currency: "PKR",
  timezone: "Asia/Karachi",
};

// GET /api/settings
export const getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne({
      singletonKey: "main",
    });

    if (!settings) {
      settings = await Settings.create(defaultSettings);
    }

    return res.status(200).json({
      success: true,
      settings,
    });
  } catch (error) {
    console.error("Get settings error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load settings",
    });
  }
};

// PUT /api/settings
export const updateSettings = async (req, res) => {
  try {
    const allowedFields = [
      "laboratoryName",
      "registrationNumber",
      "phone",
      "email",
      "address",
      "reportFooter",
      "reportDisclaimer",
      "currency",
      "timezone",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (
      updates.laboratoryName !== undefined &&
      !String(updates.laboratoryName).trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Laboratory name is required",
      });
    }

    if (
      updates.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updates.email)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    const settings = await Settings.findOneAndUpdate(
      { singletonKey: "main" },
      {
        $set: updates,
        $setOnInsert: { singletonKey: "main" },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Settings updated successfully",
      settings,
    });
  } catch (error) {
    console.error("Update settings error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to update settings",
    });
  }
};
