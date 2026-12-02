
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  RefreshCw,
  Save,
  Send,
  CheckCircle,
  XCircle,
  Lock,
} from "lucide-react";

import api from "../../services/api";

const statusStyles = {
  Draft: "bg-gray-100 text-gray-700",
  "Pending Verification": "bg-yellow-100 text-yellow-800",
  Verified: "bg-green-100 text-green-800",
  Rejected: "bg-red-100 text-red-800",
};

const ResultDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  const [result, setResult] = useState(null);
  const [parameters, setParameters] = useState([]);
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchResult = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get(`/results/${id}`);
      const data = response.data.result;

      setResult(data);
      setParameters(
        (data.parameters || []).map((parameter) => ({
          ...parameter,
          value: parameter.value ?? "",
        }))
      );
      setNotes(data.notes || "");
    } catch (error) {
      console.error("Fetch Result Error:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to load result."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchResult();
  }, [fetchResult]);

  const canEditResults = [
    "super_admin",
    "lab_admin",
    "lab_technician",
  ].includes(user?.role);
  const canVerifyResult =
    ["super_admin", "lab_admin", "pathologist"].includes(user?.role) &&
    String(user?.id) !== String(result?.enteredBy?._id || result?.enteredBy);
  const isEditable =
    canEditResults &&
    (result?.status === "Draft" || result?.status === "Rejected");

  const isPendingVerification =
    result?.status === "Pending Verification" && canVerifyResult;

  const handleValueChange = (parameterId, value) => {
    setParameters((previous) =>
      previous.map((parameter) =>
        parameter._id === parameterId
          ? { ...parameter, value }
          : parameter
      )
    );
  };

  const handleSave = async (submitAfterSave = false) => {
    const missingValues = parameters.filter(
      (parameter) => !String(parameter.value).trim()
    );

    if (submitAfterSave && missingValues.length > 0) {
      toast.error("Enter all parameter values before submitting.");
      return;
    }

    try {
      setSaving(true);

      await api.put(`/results/${id}`, {
        parameters: parameters.map((parameter) => ({
          parameterId: parameter.parameterId,
          value: parameter.value,
        })),
        notes,
      });

      if (submitAfterSave) {
        await api.patch(`/results/${id}/submit`);
        toast.success("Result submitted for verification.");
      } else {
        toast.success("Result draft updated successfully.");
      }

      await fetchResult();
    } catch (error) {
      console.error("Update Result Error:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to update result."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleVerify = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to verify this result? Verified results cannot be edited."
    );

    if (!confirmed) return;

    try {
      setSaving(true);

      await api.patch(`/results/${id}/verify`);

      toast.success("Result verified successfully.");
      await fetchResult();
    } catch (error) {
      console.error("Verify Result Error:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to verify result."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleReject = async () => {
    const rejectionReason = window.prompt(
      "Enter the reason for rejecting this result:"
    );

    if (!rejectionReason || !rejectionReason.trim()) {
      toast.error("A rejection reason is required.");
      return;
    }

    if (rejectionReason.trim().length > 500) {
      toast.error("Rejection reason cannot exceed 500 characters.");
      return;
    }

    try {
      setSaving(true);

      await api.patch(`/results/${id}/reject`, {
        rejectionReason: rejectionReason.trim(),
      });

      toast.success("Result rejected successfully.");
      await fetchResult();
    } catch (error) {
      console.error("Reject Result Error:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to reject result."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl border bg-white p-10 text-center text-gray-500">
        Loading result...
      </div>
    );
  }

  if (!result) {
    return (
      <div className="rounded-xl border bg-white p-10 text-center">
        <p className="text-gray-600">Result could not be found.</p>

        <button
          type="button"
          onClick={() => navigate("/results")}
          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white"
        >
          Back to Results
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/results")}
            className="rounded-lg border border-gray-300 p-2 hover:bg-gray-50"
          >
            <ArrowLeft size={19} />
          </button>

          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Result Details
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              {result.sampleId} — {result.testName}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchResult}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* Status */}
      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-gray-500">Result Status</p>

          <span
            className={`mt-2 inline-block rounded-full px-3 py-1 text-sm font-semibold ${
              statusStyles[result.status] ||
              "bg-gray-100 text-gray-700"
            }`}
          >
            {result.status}
          </span>
        </div>

        {result.status === "Verified" && (
          <div className="flex items-center gap-2 text-green-700">
            <Lock size={18} />
            <span className="text-sm font-medium">
              This result is locked.
            </span>
          </div>
        )}
      </div>

      {/* Patient and test information */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <p className="text-xs text-gray-500">Patient Name</p>
          <p className="mt-1 font-semibold text-gray-800">
            {result.patient?.fullName || "N/A"}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-500">Patient ID</p>
          <p className="mt-1 font-semibold text-gray-800">
            {result.patient?.patientId || "N/A"}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-500">Sample ID</p>
          <p className="mt-1 font-semibold text-blue-700">
            {result.sampleId}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-500">Test Name</p>
          <p className="mt-1 font-semibold text-gray-800">
            {result.testName}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-500">Order Number</p>
          <p className="mt-1 font-semibold text-gray-800">
            {result.order?.orderNumber || "N/A"}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-500">Entered By</p>
          <p className="mt-1 font-semibold text-gray-800">
            {result.enteredBy?.fullName || "N/A"}
          </p>
        </div>
      </div>

      {/* Result parameter table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 p-5">
          <h2 className="font-semibold text-gray-800">
            Test Results
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Review the measured parameter values and configured reference ranges.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-5 py-4">Parameter</th>
                <th className="px-5 py-4">Result</th>
                <th className="px-5 py-4">Unit</th>
                <th className="px-5 py-4">Reference Range</th>
                <th className="px-5 py-4">Flag</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {parameters.map((parameter) => (
                <tr key={parameter._id}>
                  <td className="px-5 py-4 font-medium text-gray-800">
                    {parameter.parameterName}
                  </td>

                  <td className="px-5 py-4">
                    {isEditable ? (
                      <input
                        type="text"
                        value={parameter.value}
                        maxLength={2000}
                        onChange={(e) =>
                          handleValueChange(
                            parameter._id,
                            e.target.value
                          )
                        }
                        className="w-full max-w-[150px] rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                      />
                    ) : (
                      <span className="font-semibold text-gray-800">
                        {parameter.value || "—"}
                      </span>
                    )}
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {parameter.unit || "N/A"}
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {parameter.referenceRange || "Not configured"}
                  </td>

                  <td className="px-5 py-4">
                    <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700">
                      {parameter.flag || "Not Evaluated"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Notes */}
        <div className="border-t border-gray-200 p-5">
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Laboratory Notes
          </label>

          {isEditable ? (
            <textarea
              rows="3"
              maxLength={1000}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              placeholder="Enter laboratory notes..."
            />
          ) : (
            <p className="whitespace-pre-wrap text-sm text-gray-700">
              {result.notes || "No notes added."}
            </p>
          )}
        </div>
      </div>

      {/* Rejection information */}
      {result.status === "Rejected" && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5">
          <h3 className="font-semibold text-red-800">
            Rejection Reason
          </h3>

          <p className="mt-2 text-sm text-red-700">
            {result.rejectionReason || "No reason provided."}
          </p>
        </div>
      )}

      {/* Verification information */}
      {result.status === "Verified" && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-5">
          <h3 className="font-semibold text-green-800">
            Verification Information
          </h3>

          <p className="mt-2 text-sm text-green-700">
            Verified by: {result.verifiedBy?.fullName || "N/A"}
          </p>

          <p className="mt-1 text-sm text-green-700">
            Verified at:{" "}
            {result.verifiedAt
              ? new Date(result.verifiedAt).toLocaleString()
              : "N/A"}
          </p>
        </div>
      )}

      {/* History */}
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="font-semibold text-gray-800">
          Result Activity History
        </h2>

        <div className="mt-4 space-y-4">
          {(result.history || []).map((item, index) => (
            <div
              key={`${item.action}-${index}`}
              className="border-l-2 border-blue-200 pl-4"
            >
              <p className="font-medium text-gray-800">
                {item.action}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                {item.performedBy?.fullName || "User"} —{" "}
                {item.performedAt
                  ? new Date(item.performedAt).toLocaleString()
                  : ""}
              </p>

              {item.notes && (
                <p className="mt-1 text-sm text-gray-600">
                  {item.notes}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col justify-end gap-3 sm:flex-row">
        {isEditable && (
          <>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(false)}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-5 py-3 font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <Save size={17} />
              Save Draft
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(true)}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Send size={17} />
              Submit for Verification
            </button>
          </>
        )}

        {isPendingVerification && (
          <>
            <button
              type="button"
              disabled={saving}
              onClick={handleReject}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-300 px-5 py-3 font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
            >
              <XCircle size={17} />
              Reject Result
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={handleVerify}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-3 font-medium text-white hover:bg-green-700 disabled:opacity-50"
            >
              <CheckCircle size={17} />
              Verify Result
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default ResultDetails;
