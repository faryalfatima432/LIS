import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, KeyRound, Save, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../services/api";
import { setUser } from "../features/auth/authSlice";

const Profile = () => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const [form, setForm] = useState({
    fullName: user?.fullName || "",
    email: user?.email || "",
    currentPassword: "",
    password: "",
    confirmPassword: "",
  });
  const [saving, setSaving] = useState(false);

  const updateField = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (form.fullName.trim().length < 2) {
      toast.error("Name must be at least 2 characters.");
      return;
    }

    if (form.password && form.password.length < 8) {
      toast.error("New password must be at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      toast.error("Password confirmation does not match.");
      return;
    }

    try {
      setSaving(true);
      const response = await api.put("/auth/me", {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        ...(form.password
          ? {
              currentPassword: form.currentPassword,
              password: form.password,
              confirmPassword: form.confirmPassword,
            }
          : {}),
      });

      dispatch(setUser(response.data.user));
      setForm((current) => ({
        ...current,
        fullName: response.data.user.fullName,
        email: response.data.user.email,
        currentPassword: "",
        password: "",
        confirmPassword: "",
      }));
      toast.success("Profile updated successfully.");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100";

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-700"
      >
        <ArrowLeft size={17} />
        Back to dashboard
      </Link>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-gradient-to-r from-[#711871] to-[#963b96] px-6 py-7 text-white sm:px-8">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-white/15 p-3 ring-1 ring-white/20">
              <UserRound size={27} />
            </div>
            <div>
              <h1 className="text-2xl font-bold">My Profile</h1>
              <p className="mt-1 text-sm text-white/75">
                Manage your account details and password.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-7 p-6 sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="space-y-2 text-sm font-semibold text-slate-700">
              Full name
              <input
                name="fullName"
                value={form.fullName}
                onChange={updateField}
                className={inputClass}
                minLength={2}
                maxLength={100}
                autoComplete="name"
                required
              />
            </label>

            <label className="space-y-2 text-sm font-semibold text-slate-700">
              Email address
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={updateField}
                className={inputClass}
                maxLength={254}
                autoComplete="email"
                required
              />
            </label>

            <div className="space-y-2 text-sm font-semibold text-slate-700">
              Assigned role
              <div className="flex min-h-[48px] items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4">
                <span className="capitalize">
                  {user?.role?.replaceAll("_", " ")}
                </span>
                <span className="text-xs font-medium text-slate-400">
                  Managed by system
                </span>
              </div>
              <p className="text-xs font-normal text-slate-500">
                Your role cannot be changed from your profile.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-purple-100 bg-purple-50/60 p-5">
            <div className="mb-4 flex items-center gap-2 text-[#711871]">
              <KeyRound size={18} />
              <h2 className="font-semibold">Set a new password</h2>
            </div>
            <p className="mb-4 text-sm text-slate-600">
              Passwords are securely hashed and cannot be viewed. Leave these
              fields blank to keep your current password. Confirm your current
              password before setting a new one.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm font-semibold text-slate-700 sm:col-span-2">
                Current password
                <input
                  type="password"
                  name="currentPassword"
                  value={form.currentPassword}
                  onChange={updateField}
                  className={inputClass}
                  autoComplete="current-password"
                  required={Boolean(form.password)}
                />
              </label>
              <label className="space-y-2 text-sm font-semibold text-slate-700">
                New password
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={updateField}
                  className={inputClass}
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                />
              </label>
              <label className="space-y-2 text-sm font-semibold text-slate-700">
                Confirm new password
                <input
                  type="password"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={updateField}
                  className={inputClass}
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                />
              </label>
            </div>
          </div>

          <div className="flex justify-end border-t border-slate-100 pt-5">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={17} />
              {saving ? "Saving profile..." : "Save changes"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default Profile;
