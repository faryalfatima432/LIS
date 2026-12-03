
import { useEffect, useState } from "react";
import {
  Building2,
  Clock3,
  FileText,
  RefreshCw,
  Save,
} from "lucide-react";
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

const requestSettings = async () => {
  const response = await api.get("/settings");
  return {
    ...initialSettings,
    ...response.data.settings,
  };
};

const Settings = () => {
  const [formData, setFormData] = useState(initialSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    requestSettings()
      .then((settings) => {
        if (active) setFormData(settings);
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error.response?.data?.message ||
              "Failed to load laboratory settings"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const fetchSettings = async () => {
    setLoading(true);

    try {
      setFormData(await requestSettings());
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load laboratory settings"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReload = () => {
    setLoading(true);
    fetchSettings();
  };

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
    "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#711871] focus:ring-4 focus:ring-purple-100";
  const selectClass = `${inputClass} cursor-pointer accent-[#711871]`;
  const labelClass = "text-sm font-semibold text-slate-700";

  if (loading) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-sm text-slate-500">
        <RefreshCw className="animate-spin text-[#711871]" size={24} />
        <span>Loading laboratory settings...</span>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 sm:space-y-8">
      <div className="flex flex-col gap-5 rounded-3xl border border-purple-100 bg-gradient-to-r from-[#fbf7fc] via-white to-purple-50/60 p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div className="flex items-start gap-4">
          <div className="rounded-2xl bg-gradient-to-br from-[#711871] to-[#963b96] p-3.5 text-white shadow-lg shadow-purple-900/15">
            <Building2 size={25} aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#711871]">
              Laboratory workspace
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Settings
            </h1>
            <p className="mt-1.5 max-w-xl text-sm leading-6 text-slate-500">
              Manage laboratory details, report content, and regional preferences.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReload}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-purple-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#711871] shadow-sm transition hover:border-purple-300 hover:bg-purple-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-purple-100 sm:self-auto"
        >
          <RefreshCw size={16} aria-hidden="true" />
          Reload settings
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-900/[0.03]">
          <div className="flex items-center gap-3 border-b border-slate-100 bg-gradient-to-r from-purple-50/80 to-white px-5 py-4 sm:px-6">
            <div className="rounded-xl bg-purple-100 p-2.5 text-[#711871]">
              <Building2 size={20} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="font-semibold text-slate-900">
                Laboratory Information
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Basic details about your laboratory.
              </p>
            </div>
          </div>

          <div className="grid gap-x-6 gap-y-5 p-5 sm:grid-cols-2 sm:p-6">
            <div className="sm:col-span-2">
              <label htmlFor="laboratoryName" className={labelClass}>
                Laboratory name <span className="text-[#711871]">*</span>
              </label>
              <input
                id="laboratoryName"
                name="laboratoryName"
                value={formData.laboratoryName}
                onChange={handleChange}
                className={inputClass}
                placeholder="Enter laboratory name"
                required
              />
            </div>

            <div>
              <label htmlFor="registrationNumber" className={labelClass}>
                Registration Number
              </label>
              <input
                id="registrationNumber"
                name="registrationNumber"
                value={formData.registrationNumber}
                onChange={handleChange}
                className={inputClass}
                placeholder="Enter registration number"
              />
            </div>

            <div>
              <label htmlFor="phone" className={labelClass}>
                Phone Number
              </label>
              <input
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className={inputClass}
                placeholder="Enter phone number"
              />
            </div>

            <div>
              <label htmlFor="email" className={labelClass}>
                Email Address
              </label>
              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={inputClass}
                placeholder="Enter laboratory email"
              />
            </div>

            <div>
              <label htmlFor="currency" className={labelClass}>
                Currency
              </label>
              <select
                id="currency"
                name="currency"
                value={formData.currency}
                onChange={handleChange}
                className={selectClass}
              >
                <option className="bg-white text-slate-700" value="PKR">
                  PKR - Pakistani Rupee
                </option>
                <option className="bg-white text-slate-700" value="USD">
                  USD - US Dollar
                </option>
                <option className="bg-white text-slate-700" value="GBP">
                  GBP - British Pound
                </option>
                <option className="bg-white text-slate-700" value="EUR">
                  EUR - Euro
                </option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="address" className={labelClass}>
                Laboratory Address
              </label>
              <textarea
                id="address"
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

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-900/[0.03]">
          <div className="flex items-center gap-3 border-b border-slate-100 bg-gradient-to-r from-purple-50/80 to-white px-5 py-4 sm:px-6">
            <div className="rounded-xl bg-purple-100 p-2.5 text-[#711871]">
              <FileText size={20} aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">Report settings</h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Information to display on laboratory reports.
              </p>
            </div>
          </div>

          <div className="space-y-5 p-5 sm:p-6">
            <div>
              <label htmlFor="reportFooter" className={labelClass}>
                Report Footer
              </label>
              <textarea
                id="reportFooter"
                name="reportFooter"
                value={formData.reportFooter}
                onChange={handleChange}
                rows={2}
                className={inputClass}
                placeholder="Enter report footer text"
              />
            </div>

            <div>
              <label htmlFor="reportDisclaimer" className={labelClass}>
                Report Disclaimer
              </label>
              <textarea
                id="reportDisclaimer"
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

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-900/[0.03]">
          <div className="flex items-center gap-3 border-b border-slate-100 bg-gradient-to-r from-purple-50/80 to-white px-5 py-4 sm:px-6">
            <div className="rounded-xl bg-purple-100 p-2.5 text-[#711871]">
              <Clock3 size={20} aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">System preferences</h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Configure the laboratory's default timezone.
              </p>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <label htmlFor="timezone" className={labelClass}>
              Timezone
            </label>
            <select
              id="timezone"
              name="timezone"
              value={formData.timezone}
              onChange={handleChange}
              className={selectClass}
            >
              <option className="bg-white text-slate-700" value="Asia/Karachi">
                Asia/Karachi (Pakistan)
              </option>
              <option className="bg-white text-slate-700" value="Asia/Dubai">
                Asia/Dubai
              </option>
              <option className="bg-white text-slate-700" value="UTC">
                UTC
              </option>
              <option className="bg-white text-slate-700" value="Europe/London">
                Europe/London
              </option>
              <option className="bg-white text-slate-700" value="America/New_York">
                America/New_York
              </option>
            </select>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#711871] to-[#8d278d] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-900/15 transition hover:from-[#5c155c] hover:to-[#711871] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-purple-200 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            <Save size={17} aria-hidden="true" />
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;
