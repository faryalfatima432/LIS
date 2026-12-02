
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import {
  Search,
  Plus,
  Eye,
  RefreshCw,
  FlaskConical,
  X,
  CheckCircle,
  PackageCheck,
  Play,
  Ban,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import api from "../../services/api";

const statusStyles = {
  Pending: "bg-yellow-100 text-yellow-800",
  Collected: "bg-blue-100 text-blue-800",
  Received: "bg-purple-100 text-purple-800",
  Processing: "bg-indigo-100 text-indigo-800",
  Rejected: "bg-red-100 text-red-800",
};

const SampleList = () => {
  const navigate = useNavigate();
  const role = useSelector((state) => state.auth.user?.role);
  const canCollectSamples = [
    "super_admin",
    "lab_admin",
    "phlebotomist",
  ].includes(role);
  const canProcessSamples = [
    "super_admin",
    "lab_admin",
    "lab_technician",
  ].includes(role);

  const [samples, setSamples] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalSamples, setTotalSamples] = useState(0);

  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [generating, setGenerating] = useState(false);

  const [actionLoading, setActionLoading] = useState("");

  // Fetch samples
  const fetchSamples = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get("/samples", {
        params: {
          search,
          status,
          page,
          limit: 10,
        },
      });

      setSamples(response.data.samples || []);

      setTotalPages(
        response.data.pagination?.totalPages || 1
      );

      setTotalSamples(
        response.data.pagination?.total || 0
      );
    } catch (error) {
      console.error("Fetch Samples Error:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to load samples."
      );
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    fetchSamples();
  }, [fetchSamples]);

  // Generate samples from an order
  const handleGenerateSamples = async (e) => {
    e.preventDefault();

    const enteredOrderId = orderId.trim();

    if (!enteredOrderId) {
      toast.error("Please enter an Order ID or Order Number.");
      return;
    }

    try {
      setGenerating(true);

      const response = await api.post("/samples/generate", {
        orderId: enteredOrderId,
      });

      toast.success(
        response.data.message || "Samples generated successfully."
      );

      setOrderId("");
      setShowGenerateModal(false);
      setPage(1);

      await fetchSamples();
    } catch (error) {
      console.error("Generate Samples Error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to generate samples."
      );
    } finally {
      setGenerating(false);
    }
  };

  // Perform sample action
  const handleSampleAction = async (sample, action) => {
    const actionLabels = {
      collect: "collect",
      receive: "receive",
      process: "move to processing",
      reject: "reject",
    };

    let payload = {};

    if (action === "collect") {
      const notes = window.prompt(
        "Enter collection notes (optional):"
      );

      if (notes === null) return;

      payload = { notes };
    }

    if (action === "reject") {
      const rejectionReason = window.prompt(
        "Enter the reason for rejecting this sample:"
      );

      if (!rejectionReason || !rejectionReason.trim()) {
        toast.error("Rejection reason is required.");
        return;
      }

      payload = {
        rejectionReason: rejectionReason.trim(),
      };
    }

    const confirmed = window.confirm(
      `Are you sure you want to ${actionLabels[action]} this sample?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(sample._id);

      await api.patch(
        `/samples/${sample._id}/${action}`,
        payload
      );

      toast.success(
        `Sample ${actionLabels[action]} successfully.`
      );

      await fetchSamples();
    } catch (error) {
      console.error("Sample Action Error:", error);

      toast.error(
        error.response?.data?.message ||
          `Failed to ${actionLabels[action]} sample.`
      );
    } finally {
      setActionLoading("");
    }
  };

  const getPatientName = (sample) =>
    sample.patient?.fullName || "Unknown Patient";

  const getOrderNumber = (sample) =>
    sample.order?.orderNumber || "N/A";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Sample Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Generate, collect, receive and track laboratory samples.
          </p>
        </div>

        {canCollectSamples && (
          <button
            type="button"
            onClick={() => setShowGenerateModal(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 font-medium text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            Generate Samples
          </button>
        )}
      </div>

      {/* Summary */}
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-blue-100 p-3 text-blue-700">
            <FlaskConical size={24} />
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Total Samples
            </p>

            <p className="text-2xl font-bold text-gray-800">
              {totalSamples}
            </p>
          </div>
        </div>
      </div>

      {/* Search and filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search sample, patient, test or order..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-blue-500"
          >
            <option value="all">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Collected">Collected</option>
            <option value="Received">Received</option>
            <option value="Processing">Processing</option>
            <option value="Rejected">Rejected</option>
          </select>

          <button
            type="button"
            onClick={fetchSamples}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-gray-700 hover:bg-gray-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>
      </div>

      {/* Samples table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-5 py-4 font-semibold">
                  Sample ID
                </th>

                <th className="px-5 py-4 font-semibold">
                  Patient
                </th>

                <th className="px-5 py-4 font-semibold">
                  Test
                </th>

                <th className="px-5 py-4 font-semibold">
                  Specimen
                </th>

                <th className="px-5 py-4 font-semibold">
                  Order
                </th>

                <th className="px-5 py-4 font-semibold">
                  Status
                </th>

                <th className="px-5 py-4 text-center font-semibold">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-5 py-12 text-center text-gray-500"
                  >
                    Loading samples...
                  </td>
                </tr>
              ) : samples.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-5 py-12 text-center text-gray-500"
                  >
                    No samples found.
                  </td>
                </tr>
              ) : (
                samples.map((sample) => (
                  <tr
                    key={sample._id}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-5 py-4 font-semibold text-blue-700">
                      {sample.sampleId}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-800">
                        {getPatientName(sample)}
                      </p>

                      <p className="text-xs text-gray-500">
                        {sample.patient?.patientId || "N/A"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-800">
                        {sample.testName}
                      </p>

                      <p className="text-xs text-gray-500">
                        {sample.testCode}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {sample.specimen || "N/A"}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {getOrderNumber(sample)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          statusStyles[sample.status] ||
                          "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {sample.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          title="View details"
                          onClick={() =>
                            navigate(`/samples/${sample._id}`)
                          }
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <Eye size={17} />
                        </button>

                        {canCollectSamples && sample.status === "Pending" && (
                          <button
                            type="button"
                            title="Collect sample"
                            disabled={actionLoading === sample._id}
                            onClick={() =>
                              handleSampleAction(sample, "collect")
                            }
                            className="rounded-lg p-2 text-green-600 hover:bg-green-50 disabled:opacity-50"
                          >
                            <CheckCircle size={17} />
                          </button>
                        )}

                        {canProcessSamples && sample.status === "Collected" && (
                          <>
                            <button
                              type="button"
                              title="Receive sample"
                              disabled={actionLoading === sample._id}
                              onClick={() =>
                                handleSampleAction(sample, "receive")
                              }
                              className="rounded-lg p-2 text-purple-600 hover:bg-purple-50 disabled:opacity-50"
                            >
                              <PackageCheck size={17} />
                            </button>

                            <button
                              type="button"
                              title="Reject sample"
                              disabled={actionLoading === sample._id}
                              onClick={() =>
                                handleSampleAction(sample, "reject")
                              }
                              className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                            >
                              <Ban size={17} />
                            </button>
                          </>
                        )}

                        {canProcessSamples && sample.status === "Received" && (
                          <>
                            <button
                              type="button"
                              title="Start processing"
                              disabled={actionLoading === sample._id}
                              onClick={() =>
                                handleSampleAction(sample, "process")
                              }
                              className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50 disabled:opacity-50"
                            >
                              <Play size={17} />
                            </button>

                            <button
                              type="button"
                              title="Reject sample"
                              disabled={actionLoading === sample._id}
                              onClick={() =>
                                handleSampleAction(sample, "reject")
                              }
                              className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                            >
                              <Ban size={17} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-500">
            Total samples: {totalSamples}
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((previous) => previous - 1)}
              className="rounded-lg border border-gray-300 p-2 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="text-sm text-gray-600">
              Page {page} of {totalPages}
            </span>

            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((previous) => previous + 1)}
              className="rounded-lg border border-gray-300 p-2 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Generate Samples Modal */}
      {showGenerateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">
                Generate Samples
              </h2>

              <button
                type="button"
                onClick={() => {
                  setShowGenerateModal(false);
                  setOrderId("");
                }}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleGenerateSamples}>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Order ID or Order Number
              </label>

              <input
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="Enter MongoDB ID or LIS order number"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                autoFocus
              />

              <p className="mt-2 text-xs text-gray-500">
                You can use the MongoDB Order ID or a readable
                order number such as LIS-2026-XXXXXXXX.
              </p>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowGenerateModal(false);
                    setOrderId("");
                  }}
                  disabled={generating}
                  className="rounded-lg border border-gray-300 px-4 py-2.5 text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={generating}
                  className="rounded-lg bg-blue-600 px-4 py-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {generating ? "Generating..." : "Generate Samples"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SampleList;
