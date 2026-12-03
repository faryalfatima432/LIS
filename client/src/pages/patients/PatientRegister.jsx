
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  Save,
  RotateCcw,
  Activity,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";
import { isValidPhone } from "../../utils/validation";

const initialForm = {
  fullName: "",
  dateOfBirth: "",
  gender: "",
  phone: "",
  email: "",
  bloodGroup: "Unknown",
  address: "",
  emergencyContact: "",
};

function PatientRegister() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleReset = () => {
    setFormData(initialForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.fullName.trim()) {
      return toast.error("Please enter the patient's full name");
    }

    if (!formData.dateOfBirth) {
      return toast.error("Please select date of birth");
    }

    if (!formData.gender) {
      return toast.error("Please select gender");
    }

    if (!formData.phone.trim()) {
      return toast.error("Please enter phone number");
    }

    if (!isValidPhone(formData.phone)) {
      return toast.error("Enter a valid phone number with 8 to 15 digits.");
    }

    if (
      formData.emergencyContact &&
      !isValidPhone(formData.emergencyContact)
    ) {
      return toast.error("Enter a valid emergency contact with 8 to 15 digits.");
    }

    try {
      setSaving(true);

      const response = await api.post("/patients", {
        ...formData,
        fullName: formData.fullName.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
      });

      toast.success(
        `Patient registered successfully. ID: ${response.data.patient.patientId}`
      );

      navigate("/patients", {
        state: {
          registered: true,
          patientId: response.data.patient.patientId,
        },
      });
    } catch (error) {
      console.error("Patient registration error:", error);

      toast.error(
        error.response?.data?.message ||
        "Patient registration failed. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#963b96] focus:ring-4 focus:ring-purple-100";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <div className="mx-auto max-w-5xl overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-xl shadow-purple-950/5">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-[#711871] to-[#963b96] px-6 py-5 text-white sm:px-8">
        <div>
          <Link
            to="/patients"
            className="mb-3 inline-flex items-center gap-2 text-sm text-purple-100 transition hover:text-white"
          >
            <ArrowLeft size={17} />
            Back to Patients
          </Link>

          <h1 className="text-2xl font-bold tracking-tight text-white">
            Patient Registration
          </h1>

          <p className="mt-1 text-sm text-purple-100">
            Enter patient information to create a new laboratory record.
          </p>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-white ring-1 ring-white/15">
          <UserRound size={25} />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 bg-purple-50/30 p-4 sm:p-6">

        {/* Personal Information */}
        <section className="overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-purple-100 bg-purple-50/60 px-6 py-4">
            <div className="rounded-lg bg-purple-100 p-2 text-[#711871]">
              <UserRound size={20} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-800">
                Personal Information
              </h2>
              <p className="text-xs text-slate-500">
                Basic details of the patient
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
            <div>
              <label className={labelClass}>
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Enter full name"
                className={inputClass}
                minLength={2}
                maxLength={100}
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                Date of Birth <span className="text-red-500">*</span>
              </label>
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
              <label className={labelClass}>
                Gender <span className="text-red-500">*</span>
              </label>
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
              <label className={labelClass}>Blood Group</label>
              <select
                name="bloodGroup"
                value={formData.bloodGroup}
                onChange={handleChange}
                className={inputClass}
              >
                {[
                  "Unknown",
                  "A+",
                  "A-",
                  "B+",
                  "B-",
                  "AB+",
                  "AB-",
                  "O+",
                  "O-",
                ].map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Contact Information */}
        <section className="overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-purple-100 bg-purple-50/60 px-6 py-4">
            <div className="rounded-lg bg-purple-100 p-2 text-[#711871]">
              <Activity size={20} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-800">
                Contact Information
              </h2>
              <p className="text-xs text-slate-500">
                Patient contact and address details
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
            <div>
              <label className={labelClass}>
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="03XXXXXXXXX"
                className={inputClass}
                pattern="\\+?[0-9][0-9\\s().-]{6,19}"
                title="Use 8 to 15 digits, optionally formatted with spaces, hyphens, or parentheses."
                maxLength={20}
                required
              />
            </div>

            <div>
              <label className={labelClass}>Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="patient@example.com"
                className={inputClass}
                maxLength={254}
              />
            </div>

            <div>
              <label className={labelClass}>Emergency Contact</label>
              <input
                type="tel"
                name="emergencyContact"
                value={formData.emergencyContact}
                onChange={handleChange}
                placeholder="Emergency phone number"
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
                placeholder="Enter complete address"
                rows={3}
                className={inputClass}
                maxLength={500}
              />
            </div>
          </div>
        </section>

        {/* Notice */}
        <div className="rounded-xl border border-purple-100 bg-purple-50/70 p-4 text-sm text-[#5c155c]">
          <strong>Patient ID:</strong> The system will automatically
          generate a unique Patient ID after successful registration.
        </div>

        {/* Buttons */}
        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl border border-purple-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-purple-50 disabled:opacity-50"
          >
            <RotateCcw size={17} />
            Reset Form
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#711871] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5c155c] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={17} />
            {saving ? "Registering..." : "Register Patient"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default PatientRegister;