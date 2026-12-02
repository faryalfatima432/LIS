
import { useEffect, useState } from "react";
import { FileText, Download, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

import api from "../../services/api";

const ReportList = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);

  const fetchVerifiedResults = async () => {
    try {
      setLoading(true);

      const response = await api.get("/results", {
        params: {
          status: "Verified",
          page: 1,
          limit: 100,
        },
      });

      setResults(response.data.results || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load verified results"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVerifiedResults();
  }, []);

  const downloadReport = async (result) => {
    try {
      setDownloadingId(result._id);

      const response = await api.get(
        `/reports/${result._id}/pdf`,
        {
          responseType: "blob",
        }
      );

      const pdfBlob = new Blob(
        [response.data],
        { type: "application/pdf" }
      );

      const fileUrl = window.URL.createObjectURL(pdfBlob);

      const link = document.createElement("a");
      link.href = fileUrl;
      link.download = `Lab-Report-${result._id}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(fileUrl);

      toast.success("Report downloaded successfully");
    } catch (error) {
      toast.error("Unable to download report");
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Report Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            View verified results and download laboratory reports.
          </p>
        </div>

        <button
          onClick={fetchVerifiedResults}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="rounded-xl border bg-white shadow-sm">
        <div className="border-b p-4">
          <h2 className="font-semibold text-gray-800">
            Verified Results
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Only verified results are available for final report generation.
          </p>
        </div>

        {loading ? (
          <div className="p-10 text-center text-gray-500">
            Loading verified results...
          </div>
        ) : results.length === 0 ? (
          <div className="p-10 text-center">
            <FileText
              size={40}
              className="mx-auto mb-3 text-gray-400"
            />

            <p className="font-medium text-gray-700">
              No verified results found
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Verified results will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="p-4">Patient</th>
                  <th className="p-4">Test</th>
                  <th className="p-4">Sample ID</th>
                  <th className="p-4">Verified By</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {results.map((result) => (
                  <tr key={result._id}>
                    <td className="p-4">
                      <p className="font-medium text-gray-800">
                        {result.patient?.fullName || "Unknown"}
                      </p>

                      <p className="text-xs text-gray-500">
                        {result.patient?.patientId || "-"}
                      </p>
                    </td>

                    <td className="p-4">
                      {result.testName ||
                        result.test?.testName ||
                        "-"}
                    </td>

                    <td className="p-4">
                      {result.sample?.sampleId ||
                        result.sampleId ||
                        "-"}
                    </td>

                    <td className="p-4">
                      {result.verifiedBy?.fullName || "-"}
                    </td>

                    <td className="p-4">
                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                        Verified
                      </span>
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => downloadReport(result)}
                        disabled={downloadingId === result._id}
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <Download size={16} />

                        {downloadingId === result._id
                          ? "Downloading..."
                          : "Download PDF"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportList;
