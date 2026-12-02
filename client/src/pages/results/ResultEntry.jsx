
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, Save, Send } from "lucide-react";

import api from "../../services/api";

const ResultEntry = () => {
  const { sampleId } = useParams();
  const navigate = useNavigate();

  const [sample, setSample] = useState(null);
  const [parameters, setParameters] = useState([]);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const fetchSample = async () => {
      try {
        setLoading(true);
        setLoadError("");

        const response = await api.get(
          "/results/eligible-samples"
        );

        const selectedSample = (
          response.data.samples || []
        ).find((item) => String(item._id) === sampleId);

        if (!selectedSample) {
          toast.error(
            "Sample not found or it is not ready for result entry."
          );
          navigate("/results");
          return;
        }

        if (
          selectedSample.resultStatus &&
          selectedSample.resultStatus !== "Not Entered"
        ) {
          toast.error(
            `A ${selectedSample.resultStatus.toLowerCase()} result already exists for this sample.`
          );
          navigate("/results");
          return;
        }

        const testParameters =
          selectedSample.test?.parameters || [];

        if (testParameters.length === 0) {
          toast.error(
            "This test has no configured parameters."
          );
          navigate("/results");
          return;
        }

        setSample(selectedSample);

        setParameters(
          testParameters.map((parameter) => ({
            parameterId: parameter._id,
            parameterName: parameter.parameterName,
            parameterCode: parameter.parameterCode || "",
            unit: parameter.unit || "",
            value: "",
          }))
        );
      } catch (error) {
        console.error("Fetch Sample Error:", error);

        const message =
          error.response?.data?.message || "Unable to load sample.";
        setLoadError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchSample();
  }, [sampleId, navigate]);

  const handleValueChange = (parameterId, value) => {
    setParameters((previous) =>
      previous.map((parameter) =>
        parameter.parameterId === parameterId
          ? { ...parameter, value }
          : parameter
      )
    );
  };

  const saveResult = async (submitAfterSave = false) => {
    const missingValues = parameters.filter(
      (parameter) => !String(parameter.value).trim()
    );

    if (submitAfterSave && missingValues.length > 0) {
      toast.error("Enter all parameter values before submitting.");
      return;
    }

    try {
      setSaving(true);

      const response = await api.post("/results", {
        sampleId,
        parameters: parameters.map((parameter) => ({
          parameterId: parameter.parameterId,
          value: parameter.value,
        })),
        notes,
      });

      const resultId = response.data.result?._id;

      if (!resultId) {
        toast.error("Result was saved, but its ID was not returned.");
        return;
      }

      if (submitAfterSave) {
        await api.patch(`/results/${resultId}/submit`);

        toast.success("Result submitted for verification.");
      } else {
        toast.success("Result draft saved successfully.");
      }

      navigate(`/results/${resultId}`);
    } catch (error) {
      console.error("Save Result Error:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to save result."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl border bg-white p-10 text-center text-gray-500">
        Loading sample information...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-10 text-center">
        <p className="font-medium text-red-700">{loadError}</p>
        <button
          type="button"
          onClick={() => navigate("/results")}
          className="mt-4 rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
          Back to Results
        </button>
      </div>
    );
  }

  if (!sample) return null;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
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
            Enter Test Results
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Enter the measured values for each test parameter.
          </p>
        </div>
      </div>

      {/* Sample information */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-xs text-gray-500">Sample ID</p>
          <p className="mt-1 font-semibold text-blue-700">
            {sample.sampleId}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-500">Patient</p>
          <p className="mt-1 font-semibold text-gray-800">
            {sample.patient?.fullName || "N/A"}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-500">Test</p>
          <p className="mt-1 font-semibold text-gray-800">
            {sample.testName}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-500">Specimen</p>
          <p className="mt-1 font-semibold text-gray-800">
            {sample.specimen || "N/A"}
          </p>
        </div>
      </div>

      {/* Parameters */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 p-5">
          <h2 className="font-semibold text-gray-800">
            Test Parameters
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Enter values exactly as produced by the analyzer or measured by the laboratory.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-5 py-4">Parameter</th>
                <th className="px-5 py-4">Code</th>
                <th className="px-5 py-4">Result Value</th>
                <th className="px-5 py-4">Unit</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {parameters.map((parameter) => (
                <tr key={parameter.parameterId}>
                  <td className="px-5 py-4 font-medium text-gray-800">
                    {parameter.parameterName}
                  </td>

                  <td className="px-5 py-4 text-gray-500">
                    {parameter.parameterCode || "N/A"}
                  </td>

                  <td className="px-5 py-4">
                    <input
                      type="text"
                      value={parameter.value}
                      maxLength={2000}
                      onChange={(e) =>
                        handleValueChange(
                          parameter.parameterId,
                          e.target.value
                        )
                      }
                      placeholder="Enter result"
                      className="w-full max-w-[180px] rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                    />
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {parameter.unit || "N/A"}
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

          <textarea
            rows="3"
            maxLength={1000}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Enter observations or relevant notes..."
            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col justify-end gap-3 sm:flex-row">
        <button
          type="button"
          disabled={saving}
          onClick={() => saveResult(false)}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-5 py-3 font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <Save size={17} />
          {saving ? "Saving..." : "Save Draft"}
        </button>

        <button
          type="button"
          disabled={saving}
          onClick={() => saveResult(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <Send size={17} />
          {saving ? "Processing..." : "Submit for Verification"}
        </button>
      </div>
    </div>
  );
};

export default ResultEntry;
