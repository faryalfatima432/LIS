import Order from "../models/Order.js";
import Patient from "../models/Patient.js";
import Result from "../models/Result.js";
import Sample from "../models/Sample.js";
import User from "../models/Users.js";

export const getDashboardSummary = async (req, res) => {
  try {
    const role = req.user.role;
    const canViewPatients = [
      "super_admin",
      "lab_admin",
      "receptionist",
    ].includes(role);
    const canViewOrders = [
      "super_admin",
      "lab_admin",
      "receptionist",
    ].includes(role);
    const canViewSamples = [
      "super_admin",
      "lab_admin",
      "lab_technician",
      "phlebotomist",
    ].includes(role);
    const canViewResults = [
      "super_admin",
      "lab_admin",
      "lab_technician",
      "pathologist",
    ].includes(role);

    const [patients, orders, pendingSamples, verifiedResults, users, recentOrders, recentSamples, recentResults] =
      await Promise.all([
        canViewPatients
          ? Patient.countDocuments({ isActive: true })
          : Promise.resolve(null),
        canViewOrders
          ? Order.countDocuments({ orderStatus: { $ne: "Cancelled" } })
          : Promise.resolve(null),
        canViewSamples
          ? Sample.countDocuments({
              status: { $in: ["Pending", "Collected", "Received", "Processing"] },
            })
          : Promise.resolve(null),
        canViewResults
          ? Result.countDocuments({ status: "Verified" })
          : Promise.resolve(null),
        role === "super_admin"
          ? User.countDocuments({ isActive: true })
          : Promise.resolve(null),
        canViewOrders
          ? Order.find()
          .select("orderNumber orderStatus createdAt")
          .populate("patient", "fullName")
          .sort({ createdAt: -1 })
          .limit(5)
          .lean()
          : Promise.resolve([]),
        canViewSamples
          ? Sample.find()
          .select("sampleId testName status createdAt")
          .sort({ updatedAt: -1 })
          .limit(5)
          .lean()
          : Promise.resolve([]),
        canViewResults
          ? Result.find()
          .select("sampleId testName status createdAt")
          .sort({ updatedAt: -1 })
          .limit(5)
          .lean()
          : Promise.resolve([]),
      ]);

    const recentActivity = [
      ...recentOrders.map((order) => ({
        id: `order-${order._id}`,
        type: "order",
        title: `Order ${order.orderNumber}`,
        detail: `${order.patient?.fullName || "Patient"} · ${order.orderStatus}`,
        createdAt: order.createdAt,
      })),
      ...recentSamples.map((sample) => ({
        id: `sample-${sample._id}`,
        type: "sample",
        title: `Sample ${sample.sampleId}`,
        detail: `${sample.testName} · ${sample.status}`,
        createdAt: sample.updatedAt || sample.createdAt,
      })),
      ...recentResults.map((result) => ({
        id: `result-${result._id}`,
        type: "result",
        title: `Result ${result.sampleId}`,
        detail: `${result.testName} · ${result.status}`,
        createdAt: result.updatedAt || result.createdAt,
      })),
    ]
      .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
      .slice(0, 8);

    return res.status(200).json({
      success: true,
      summary: {
        patients,
        orders,
        pendingSamples,
        verifiedResults,
        users,
      },
      recentActivity,
    });
  } catch (error) {
    console.error("Get dashboard summary error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Unable to load dashboard data.",
    });
  }
};
