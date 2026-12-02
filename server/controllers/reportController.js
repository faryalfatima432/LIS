
import mongoose from "mongoose";
import PDFDocument from "pdfkit";
import Result from "../models/Result.js";

// Convert values safely into printable text
const printable = (value) => {
  if (value === undefined || value === null || value === "") {
    return "-";
  }

  if (typeof value === "object") {
    if (value.minValue !== undefined || value.maxValue !== undefined) {
      const min = value.minValue ?? "-";
      const max = value.maxValue ?? "-";
      return `${min} - ${max}`;
    }

    return JSON.stringify(value);
  }

  return String(value);
};

// Generate a PDF for a verified result
export const downloadResultReport = async (req, res) => {
  try {
    const { resultId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(resultId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid result ID",
      });
    }

    const result = await Result.findById(resultId)
      .populate("patient")
      .populate("sample")
      .populate("test")
      .populate("verifiedBy", "fullName email")
      .populate("enteredBy", "fullName email");

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Result not found",
      });
    }

    if (result.status !== "Verified") {
      return res.status(400).json({
        success: false,
        message: "Only verified results can generate final reports",
      });
    }

    if (!result.patient) {
      return res.status(400).json({
        success: false,
        message: "Patient information is missing",
      });
    }

    const patient = result.patient;

    const safeFileName = `Lab-Report-${String(
      result._id
    )}.pdf`;

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${safeFileName}"`
    );

    const doc = new PDFDocument({
      size: "A4",
      margins: {
        top: 45,
        bottom: 45,
        left: 45,
        right: 45,
      },
    });

    doc.pipe(res);

    // Laboratory heading
    doc
      .fontSize(22)
      .font("Helvetica-Bold")
      .text("LABORATORY REPORT", { align: "center" });

    doc.moveDown(0.3);

    doc
      .fontSize(10)
      .font("Helvetica")
      .text("Laboratory Information System", {
        align: "center",
      });

    doc.moveDown();

    doc.moveTo(45, doc.y)
      .lineTo(550, doc.y)
      .stroke();

    doc.moveDown();

    // Report information
    doc.fontSize(11).font("Helvetica-Bold");
    doc.text("REPORT INFORMATION");

    doc.moveDown(0.5);
    doc.font("Helvetica").fontSize(10);

    doc.text(`Report ID: ${result._id}`);
    doc.text(`Order ID: ${result.order || "-"}`);
    doc.text(`Report Date: ${new Date().toLocaleString()}`);
    doc.text(`Verification Date: ${
      result.verifiedAt
        ? new Date(result.verifiedAt).toLocaleString()
        : "-"
    }`);

    doc.moveDown();

    // Patient information
    doc.font("Helvetica-Bold").fontSize(11);
    doc.text("PATIENT INFORMATION");

    doc.moveDown(0.5);
    doc.font("Helvetica").fontSize(10);

    doc.text(`Patient ID: ${patient.patientId || "-"}`);
    doc.text(`Patient Name: ${patient.fullName || "-"}`);
    doc.text(`Gender: ${patient.gender || "-"}`);

    doc.text(
      `Date of Birth: ${
        patient.dateOfBirth
          ? new Date(patient.dateOfBirth).toLocaleDateString()
          : patient.dob
            ? new Date(patient.dob).toLocaleDateString()
            : "-"
      }`
    );

    doc.text(`Phone: ${patient.phone || "-"}`);

    doc.moveDown();

    // Test information
    doc.font("Helvetica-Bold").fontSize(11);
    doc.text("TEST INFORMATION");

    doc.moveDown(0.5);
    doc.font("Helvetica").fontSize(10);

    doc.text(`Test: ${result.testName || result.test?.testName || "-"}`);
    doc.text(`Sample ID: ${result.sample?.sampleId || result.sampleId || "-"}`);
    doc.text(`Specimen: ${result.sample?.specimen || "-"}`);

    doc.moveDown();

    // Result table heading
    doc.font("Helvetica-Bold").fontSize(11);
    doc.text("TEST RESULTS");

    doc.moveDown(0.5);

    const columns = {
      parameter: 45,
      value: 250,
      unit: 340,
      range: 410,
      flag: 510,
    };

    const drawTableHeader = () => {
      const y = doc.y;

      doc.font("Helvetica-Bold").fontSize(8);

      doc.text("Parameter", columns.parameter, y, { width: 195 });
      doc.text("Value", columns.value, y, { width: 80 });
      doc.text("Unit", columns.unit, y, { width: 65 });
      doc.text("Reference", columns.range, y, { width: 95 });
      doc.text("Flag", columns.flag, y, { width: 40 });

      doc.moveDown(1.5);

      doc.moveTo(45, doc.y)
        .lineTo(550, doc.y)
        .stroke();

      doc.moveDown(0.5);
    };

    drawTableHeader();

    for (const parameter of result.parameters || []) {
      if (doc.y > 700) {
        doc.addPage();
        drawTableHeader();
      }

      const y = doc.y;

      doc.font("Helvetica").fontSize(8);

      doc.text(
        printable(parameter.parameterName),
        columns.parameter,
        y,
        { width: 195 }
      );

      doc.text(
        printable(parameter.value),
        columns.value,
        y,
        { width: 80 }
      );

      doc.text(
        printable(parameter.unit),
        columns.unit,
        y,
        { width: 65 }
      );

      doc.text(
        printable(parameter.referenceRange),
        columns.range,
        y,
        { width: 95 }
      );

      doc.text(
        printable(parameter.flag),
        columns.flag,
        y,
        { width: 40 }
      );

      doc.moveDown(1.5);
    }

    doc.moveDown();

    // Notes
    doc.font("Helvetica-Bold").fontSize(10);
    doc.text("Laboratory Notes");

    doc.font("Helvetica").fontSize(9);
    doc.text(result.notes || "No additional notes.");

    doc.moveDown(2);

    // Verification details
    doc.font("Helvetica-Bold").fontSize(10);
    doc.text("VERIFICATION");

    doc.font("Helvetica").fontSize(9);

    doc.text(
      `Verified By: ${result.verifiedBy?.fullName || "-"}`
    );

    doc.text(
      `Verification Date: ${
        result.verifiedAt
          ? new Date(result.verifiedAt).toLocaleString()
          : "-"
      }`
    );

    doc.moveDown(2);

    doc.fontSize(8).fillColor("gray").text(
      "This report was generated electronically by the Laboratory Information System.",
      { align: "center" }
    );

    doc.end();
  } catch (error) {
    console.error("Report generation error:", error);

    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: "Unable to generate laboratory report",
      });
    } else {
      res.destroy(error);
    }
  }
};
