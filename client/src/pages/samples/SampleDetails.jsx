
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, RefreshCw, FlaskConical } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";

const statusStyles = {
  Pending: "bg-yellow-100 text-yellow-800",
  Collected: "bg-blue-100 text-blue-800",
  Received: "bg-indigo-100 text-indigo-800",
  Processing: "bg-purple-100 text-purple-800",
  Rejected: "bg-red-100 text-red-800",
};

function SampleDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [sample, setSample] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchSample = async () => {
    try {
      setLoading(true);

      const response = await api.get(`/samples/${id}`);
      setSample(response.data.sample);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load sample."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSample();
  }, [id]);

  const formatDate = (date) => {
    if (!date) return "Not recorded";

    return new Date(date).toLocaleString("en-PK", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const detail = (label, value) => (
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-1 break-words font-medium text-gray-800">
        {value || "—"}
      </p>
    </div>
  );

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (!sample) {
    return (
      <div className="rounded-xl border bg-white p-8 text-center">
        <h2 className="font-semibold text-gray-800">
          Sample not found
        </h2>
        <button
          onClick={() => navigate("/samples")}
          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white"
        >
          Back to Samples
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <button
            onClick={() => navigate("/samples")}
            className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Back to Samples
          </button>

          <h1 className="text-2xl font-bold text-gray-800">
            Sample Details
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            {sample.sampleId}
          </p>
        </div>

        <button
          onClick={fetchSample}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
              <FlaskConical size={24} />
            </div>

            <div>
              <p className="text-sm text-gray-500">Sample ID</p>
              <h2 className="text-xl font-bold text-gray-800">
                {sample.sampleId}
              </h2>
            </div>
          </div>

          <span
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
              statusStyles[sample.status] || "bg-gray-100 text-gray-700"
            }`}
          >
            {sample.status}
          </span>
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-5 font-semibold text-gray-800">
          Patient Information
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {detail("Patient Name", sample.patient?.fullName)}
          {detail("Patient ID", sample.patient?.patientId)}
          {detail("Phone", sample.patient?.phone)}
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-5 font-semibold text-gray-800">
          Test and Specimen Information
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {detail("Test Name", sample.testName)}
          {detail("Test Code", sample.testCode)}
          {detail("Specimen", sample.specimen)}
          {detail("Container", sample.container)}
          {detail("Order Number", sample.order?.orderNumber)}
          {detail("Created", formatDate(sample.createdAt))}
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-5 font-semibold text-gray-800">
          Collection and Receiving Information
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {detail(
            "Collected By",
            sample.collectedBy?.fullName
          )}
          {detail(
            "Collection Date",
            formatDate(sample.collectedAt)
          )}
          {detail(
            "Received By",
            sample.receivedBy?.fullName
          )}
          {detail(
            "Received Date",
            formatDate(sample.receivedAt)
          )}
        </div>
      </section>

      {sample.rejectionReason && (
        <section className="rounded-xl border border-red-200 bg-red-50 p-5">
          <h2 className="font-semibold text-red-800">
            Sample Rejection Reason
          </h2>
          <p className="mt-2 text-sm text-red-700">
            {sample.rejectionReason}
          </p>
        </section>
      )}

      {sample.notes && (
        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="font-semibold text-gray-800">
            Collection Notes
          </h2>
          <p className="mt-2 whitespace-pre-wrap text-sm text-gray-600">
            {sample.notes}
          </p>
        </section>
      )}
    </div>
  );
}

export default SampleDetails;
