
import { useEffect, useState } from "react";
import { Save, RefreshCw, Building2 } from "lucide-react";
import toast from "react-hot-toast";

import api from "../../services/api";

const initialSettings = {
  laboratoryName: "",
  registrationNumber: "",
  phone: "",
  email: "",
  address: "",
  reportFooter: "",
  reportDisclaimer: "",
  currency: "PKR",
  timezone: "Asia/Karachi",
};

const Settings = () => {
  const [formData, setFormData] = useState(initialSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchSettings = async () => {
    try {
      setLoading(true);

      const response = await api.get("/settings");

      setFormData({
        ...initialSettings,
        ...response.data.settings,
      });
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load laboratory settings"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.laboratoryName.trim()) {
      toast.error("Laboratory name is required");
      return;
    }

    try {
      setSaving(true);

      const response = await api.put("/settings", formData);

      setFormData({
        ...initialSettings,
        ...response.data.settings,
      });

      toast.success("Settings saved successfully");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to save settings. Check your permissions."
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "mt-1 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass =
    "text-sm font-medium text-gray-700";

  if (loading) {
    return (
      <div className="p-10 text-center text-gray-500">
        Loading settings...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Settings Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage laboratory information and report preferences.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchSettings}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Reload
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Laboratory Information */}
        <section className="rounded-xl border bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b p-5">
            <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
              <Building2 size={22} />
            </div>

            <div>
              <h2 className="font-semibold text-gray-800">
                Laboratory Information
              </h2>

              <p className="text-sm text-gray-500">
                Basic details about your laboratory.
              </p>
            </div>
          </div>

          <div className="grid gap-5 p-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className={labelClass}>
                Laboratory Name *
              </label>

              <input
                name="laboratoryName"
                value={formData.laboratoryName}
                onChange={handleChange}
                className={inputClass}
                placeholder="Enter laboratory name"
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                Registration Number
              </label>

              <input
                name="registrationNumber"
                value={formData.registrationNumber}
                onChange={handleChange}
                className={inputClass}
                placeholder="Enter registration number"
              />
            </div>

            <div>
              <label className={labelClass}>
                Phone Number
              </label>

              <input
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className={inputClass}
                placeholder="Enter phone number"
              />
            </div>

            <div>
              <label className={labelClass}>
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={inputClass}
                placeholder="Enter laboratory email"
              />
            </div>

            <div>
              <label className={labelClass}>
                Currency
              </label>

              <select
                name="currency"
                value={formData.currency}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="PKR">PKR - Pakistani Rupee</option>
                <option value="USD">USD - US Dollar</option>
                <option value="GBP">GBP - British Pound</option>
                <option value="EUR">EUR - Euro</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>
                Laboratory Address
              </label>

              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                rows={3}
                className={inputClass}
                placeholder="Enter complete laboratory address"
              />
            </div>
          </div>
        </section>

        {/* Report Settings */}
        <section className="rounded-xl border bg-white shadow-sm">
          <div className="border-b p-5">
            <h2 className="font-semibold text-gray-800">
              Report Settings
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Information to display on laboratory reports.
            </p>
          </div>

          <div className="space-y-5 p-5">
            <div>
              <label className={labelClass}>
                Report Footer
              </label>

              <textarea
                name="reportFooter"
                value={formData.reportFooter}
                onChange={handleChange}
                rows={2}
                className={inputClass}
                placeholder="Enter report footer text"
              />
            </div>

            <div>
              <label className={labelClass}>
                Report Disclaimer
              </label>

              <textarea
                name="reportDisclaimer"
                value={formData.reportDisclaimer}
                onChange={handleChange}
                rows={3}
                className={inputClass}
                placeholder="Enter report disclaimer"
              />
            </div>
          </div>
        </section>

        {/* System Preferences */}
        <section className="rounded-xl border bg-white shadow-sm">
          <div className="border-b p-5">
            <h2 className="font-semibold text-gray-800">
              System Preferences
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Configure the laboratory's default timezone.
            </p>
          </div>

          <div className="p-5">
            <label className={labelClass}>
              Timezone
            </label>

            <select
              name="timezone"
              value={formData.timezone}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="Asia/Karachi">
                Asia/Karachi (Pakistan)
              </option>
              <option value="Asia/Dubai">
                Asia/Dubai
              </option>
              <option value="UTC">
                UTC
              </option>
              <option value="Europe/London">
                Europe/London
              </option>
              <option value="America/New_York">
                America/New_York
              </option>
            </select>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;
