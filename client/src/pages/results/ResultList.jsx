
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import {
  Search,
  RefreshCw,
  Eye,
  Plus,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import api from "../../services/api";

const statusStyles = {
  Draft: "bg-gray-100 text-gray-700",
  "Pending Verification": "bg-yellow-100 text-yellow-800",
  Verified: "bg-green-100 text-green-800",
  Rejected: "bg-red-100 text-red-800",
  "Not Entered": "bg-blue-100 text-blue-800",
};

const ResultList = () => {
  const navigate = useNavigate();
  const role = useSelector((state) => state.auth.user?.role);
  const canEnterResults = [
    "super_admin",
    "lab_admin",
    "lab_technician",
  ].includes(role);

  const [results, setResults] = useState([]);
  const [eligibleSamples, setEligibleSamples] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);

  const fetchData = useCallback(async () => {
    setLoading(true);

    try {
      // Fetch results independently so a role restriction on
      // eligible samples does not hide the result list.
      const resultRequest = api.get("/results", {
        params: {
          search,
          status,
          page,
          limit: 10,
        },
      });

      const sampleRequest = canEnterResults
        ? api.get("/results/eligible-samples").catch((error) => {
            console.error("Fetch Eligible Samples Error:", error);
            toast.error(
              error.response?.data?.message ||
                "Unable to load samples ready for result entry."
            );
            return { data: { samples: [] } };
          })
        : Promise.resolve({ data: { samples: [] } });

      const [resultResponse, sampleResponse] = await Promise.all([
        resultRequest,
        sampleRequest,
      ]);

      setResults(resultResponse.data.results || []);
      setEligibleSamples(sampleResponse.data.samples || []);

      setTotalPages(
        resultResponse.data.pagination?.totalPages || 1
      );

      setTotalResults(
        resultResponse.data.pagination?.total || 0
      );
    } catch (error) {
      console.error("Fetch Results Error:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to load results."
      );
    } finally {
      setLoading(false);
    }
  }, [search, status, page, canEnterResults]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const getPatientName = (result) =>
    result.patient?.fullName || "Unknown Patient";

  const getSampleId = (result) =>
    result.sample?.sampleId || result.sampleId || "N/A";

  const getOrderNumber = (result) =>
    result.order?.orderNumber || "N/A";

  const visibleEligibleSamples = eligibleSamples.filter((sample) => {
    if (sample.resultStatus !== "Not Entered") return false;

    const value = search.trim().toLowerCase();

    if (!value) return true;

    return [
      sample.sampleId,
      sample.testName,
      sample.testCode,
      sample.patient?.fullName,
      sample.patient?.patientId,
    ].some((item) =>
      String(item || "").toLowerCase().includes(value)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Result Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Enter, review and verify laboratory test results.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchData}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${canEnterResults ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Total Results</p>
          <p className="mt-2 text-2xl font-bold text-gray-800">
            {totalResults}
          </p>
        </div>

        {canEnterResults && <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Ready for Entry</p>
          <p className="mt-2 text-2xl font-bold text-blue-700">
            {visibleEligibleSamples.length}
          </p>
        </div>}

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Pending Verification</p>
          <p className="mt-2 text-2xl font-bold text-yellow-700">
            {results.filter(
              (item) => item.status === "Pending Verification"
            ).length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Verified on This Page</p>
          <p className="mt-2 text-2xl font-bold text-green-700">
            {results.filter((item) => item.status === "Verified").length}
          </p>
        </div>
      </div>

      {/* Search and filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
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
              placeholder="Search patient, sample or test..."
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
            <option value="all">All Results</option>
            <option value="Draft">Draft</option>
            <option value="Pending Verification">
              Pending Verification
            </option>
            <option value="Verified">Verified</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Samples ready for result entry */}
      {canEnterResults && <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col gap-2 border-b border-gray-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-800">
              Samples Ready for Result Entry
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Only samples in Processing status appear here.
            </p>
          </div>

          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">
            {visibleEligibleSamples.length} available
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-5 py-4">Sample ID</th>
                <th className="px-5 py-4">Patient</th>
                <th className="px-5 py-4">Test</th>
                <th className="px-5 py-4">Order</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-5 py-10 text-center text-gray-500">
                    Loading samples...
                  </td>
                </tr>
              ) : visibleEligibleSamples.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-5 py-10 text-center text-gray-500">
                    No samples are currently available for result entry.
                  </td>
                </tr>
              ) : (
                visibleEligibleSamples.map((sample) => (
                  <tr key={sample._id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-semibold text-blue-700">
                      {sample.sampleId}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-800">
                        {sample.patient?.fullName || "Unknown Patient"}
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
                      {sample.order?.orderNumber || "N/A"}
                    </td>

                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/results/entry/${sample._id}`)
                        }
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 font-medium text-white hover:bg-blue-700"
                      >
                        <Plus size={15} />
                        Enter Result
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>}

      {/* Existing results */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 p-5">
          <h2 className="font-semibold text-gray-800">
            Existing Results
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Review drafts and track submitted and verified results.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-5 py-4">Sample ID</th>
                <th className="px-5 py-4">Patient</th>
                <th className="px-5 py-4">Test</th>
                <th className="px-5 py-4">Order</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center text-gray-500">
                    Loading results...
                  </td>
                </tr>
              ) : results.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center text-gray-500">
                    No results found.
                  </td>
                </tr>
              ) : (
                results.map((result) => (
                  <tr key={result._id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-semibold text-blue-700">
                      {getSampleId(result)}
                    </td>

                    <td className="px-5 py-4 text-gray-800">
                      {getPatientName(result)}
                    </td>

                    <td className="px-5 py-4 text-gray-800">
                      {result.testName}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {getOrderNumber(result)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          statusStyles[result.status] ||
                          "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {result.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => navigate(`/results/${result._id}`)}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-gray-700 hover:bg-gray-50"
                      >
                        <Eye size={16} />
                        View
                      </button>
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
            Total results: {totalResults}
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((previous) => previous - 1)}
              className="rounded-lg border border-gray-300 p-2 disabled:opacity-40"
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
              className="rounded-lg border border-gray-300 p-2 disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultList;
