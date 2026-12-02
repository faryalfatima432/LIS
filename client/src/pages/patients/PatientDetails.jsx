
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, UserRound } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";
import { isValidPhone } from "../../utils/validation";

const emptyForm = {
  fullName: "",
  dateOfBirth: "",
  gender: "",
  phone: "",
  email: "",
  bloodGroup: "Unknown",
  address: "",
  emergencyContact: "",
};

function PatientDetails() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const isEdit = location.pathname.endsWith("/edit");

  const [patient, setPatient] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        setLoading(true);

        const response = await api.get(`/patients/${id}`);
        const data = response.data.patient;

        setPatient(data);

        setFormData({
          fullName: data.fullName || "",
          dateOfBirth: data.dateOfBirth
            ? new Date(data.dateOfBirth).toISOString().slice(0, 10)
            : "",
          gender: data.gender || "",
          phone: data.phone || "",
          email: data.email || "",
          bloodGroup: data.bloodGroup || "Unknown",
          address: data.address || "",
          emergencyContact: data.emergencyContact || "",
        });
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Unable to load patient"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPatient();
  }, [id]);

  const handleChange = (e) => {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isValidPhone(formData.phone)) {
      toast.error("Enter a valid phone number with 8 to 15 digits.");
      return;
    }

    if (
      formData.emergencyContact &&
      !isValidPhone(formData.emergencyContact)
    ) {
      toast.error("Enter a valid emergency contact with 8 to 15 digits.");
      return;
    }

    try {
      setSaving(true);

      const response = await api.put(`/patients/${id}`, formData);

      setPatient(response.data.patient);

      toast.success("Patient information updated successfully");
      navigate("/patients");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update patient"
      );
    } finally {
      setSaving(false);
    }
  };

  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";
  const inputClass =
    "w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  if (loading) {
    return <div className="p-10 text-center text-slate-500">Loading patient...</div>;
  }

  if (!patient) {
    return (
      <div className="rounded-xl bg-white p-8 text-center">
        <p className="text-slate-600">Patient record could not be found.</p>
        <Link to="/patients" className="mt-4 inline-block text-blue-600">
          Back to Patients
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/patients"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600"
      >
        <ArrowLeft size={17} />
        Back to Patients
      </Link>

      <div className="rounded-xl border bg-white shadow-sm">
        <div className="flex items-center gap-4 border-b bg-slate-50 p-6">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
            <UserRound size={26} />
          </div>

          <div className="min-w-0">
            <h1 className="text-xl font-bold text-slate-800">
              {isEdit ? "Edit Patient" : patient.fullName}
            </h1>
            <p className="mt-1 text-sm text-blue-600">
              {patient.patientId}
            </p>
          </div>
        </div>

        {isEdit ? (
          <form onSubmit={handleSubmit} className="space-y-5 p-6">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className={labelClass}>Full Name *</label>
                <input
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  className={inputClass}
                  required
                  minLength={2}
                  maxLength={100}
                />
              </div>

              <div>
                <label className={labelClass}>Date of Birth *</label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  max={new Date().toISOString().slice(0, 10)}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Gender *</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Phone *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className={inputClass}
                  required
                  pattern="\\+?[0-9][0-9\\s().-]{6,19}"
                  title="Use 8 to 15 digits, optionally formatted with spaces, hyphens, or parentheses."
                  maxLength={20}
                />
              </div>

              <div>
                <label className={labelClass}>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={inputClass}
                  maxLength={254}
                />
              </div>

              <div>
                <label className={labelClass}>Blood Group</label>
                <select
                  name="bloodGroup"
                  value={formData.bloodGroup}
                  onChange={handleChange}
                  className={inputClass}
                >
                  {["Unknown", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                    (group) => (
                      <option key={group} value={group}>{group}</option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label className={labelClass}>Emergency Contact</label>
                <input
                  type="tel"
                  name="emergencyContact"
                  value={formData.emergencyContact}
                  onChange={handleChange}
                  className={inputClass}
                  pattern="\\+?[0-9][0-9\\s().-]{6,19}"
                  title="Use 8 to 15 digits, optionally formatted with spaces, hyphens, or parentheses."
                  maxLength={20}
                />
              </div>

              <div>
                <label className={labelClass}>Address</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  rows={3}
                  className={inputClass}
                  maxLength={500}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t pt-5">
              <Link
                to="/patients"
                className="rounded-lg border px-5 py-3 text-sm font-semibold text-slate-600"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                <Save size={17} />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-2">
            {[
              ["Full Name", patient.fullName],
              ["Patient ID", patient.patientId],
              ["Date of Birth", new Date(patient.dateOfBirth).toLocaleDateString()],
              ["Gender", patient.gender],
              ["Phone", patient.phone],
              ["Email", patient.email || "Not provided"],
              ["Blood Group", patient.bloodGroup],
              ["Emergency Contact", patient.emergencyContact || "Not provided"],
              ["Address", patient.address || "Not provided"],
              ["Registration Date", new Date(patient.createdAt).toLocaleString()],
            ].map(([label, value]) => (
              <div key={label} className="border-b border-slate-100 pb-3">
                <p className="text-xs font-medium uppercase text-slate-400">
                  {label}
                </p>
                <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                  {value}
                </p>
              </div>
            ))}

            <div className="sm:col-span-2 flex justify-end">
              <Link
                to={`/patients/${id}/edit`}
                className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Edit Patient
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default PatientDetails;