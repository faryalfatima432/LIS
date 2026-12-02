
import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";

import api from "../services/api";
import { setCredentials } from "../features/auth/authSlice";

function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const response = await api.post("/auth/login", formData);

      dispatch(setCredentials(response.data));

      toast.success("Login successful!");
      navigate("/dashboard");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to log in"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f7f3f8] p-4 sm:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-2xl shadow-purple-950/10 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden overflow-hidden bg-gradient-to-br from-[#391239] via-[#5c155c] to-[#711871] p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="pointer-events-none absolute -right-32 -top-20 h-96 w-96 rounded-full border-[56px] border-white/[0.06]" />
          <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-[#963b96]/30 blur-3xl" />
          <div className="relative">
            <div className="inline-flex items-center gap-3">
              <span className="rounded-2xl bg-white/10 p-3 ring-1 ring-white/15">
                <Activity size={27} />
              </span>
              <span className="text-xl font-bold tracking-tight">LIS System</span>
            </div>
          </div>
          <div className="relative max-w-lg">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-purple-200">
              Laboratory operations
            </p>
            <h1 className="text-4xl font-bold leading-tight tracking-tight">
              Trusted results start with a connected laboratory.
            </h1>
            <p className="mt-5 max-w-md text-base leading-7 text-purple-100/80">
              Manage patient records, samples, and diagnostic workflows in one
              secure workspace built for your team.
            </p>
          </div>
          <div className="relative flex items-center gap-2 text-sm text-purple-100/75">
            <ShieldCheck size={17} />
            <span>Secure, role-based access for laboratory teams</span>
          </div>
        </section>

        <section className="flex items-center justify-center px-6 py-10 sm:px-12 lg:px-14">
          <div className="w-full max-w-md">
            <div className="mb-10 flex items-center gap-3 lg:hidden">
              <span className="rounded-xl bg-[#711871] p-2.5 text-white shadow-lg shadow-purple-900/20">
                <Activity size={23} />
              </span>
              <span className="text-lg font-bold text-slate-800">LIS System</span>
            </div>

            <div className="mb-8">
              <p className="mb-2 text-sm font-semibold text-[#711871]">
                Welcome back
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                Sign in to your account
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Enter your work credentials to access your laboratory workspace.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email address
                </label>
                <div className="flex items-center rounded-xl border border-slate-200 bg-white px-3.5 transition focus-within:border-[#963b96] focus-within:ring-4 focus-within:ring-purple-100">
                  <Mail size={18} aria-hidden="true" className="shrink-0 text-slate-400" />
                  <input
                    id="login-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@laboratory.com"
                    className="w-full bg-transparent p-3.5 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Password
                </label>
                <div className="flex items-center rounded-xl border border-slate-200 bg-white px-3.5 transition focus-within:border-[#963b96] focus-within:ring-4 focus-within:ring-purple-100">
                  <Lock size={18} aria-hidden="true" className="shrink-0 text-slate-400" />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    autoComplete="current-password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    className="w-full bg-transparent p-3.5 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="ml-2 rounded-lg p-1.5 text-slate-400 transition hover:bg-purple-50 hover:text-[#711871] focus:outline-none focus:ring-2 focus:ring-[#963b96]"
                  >
                    {showPassword
                      ? <EyeOff size={18} aria-hidden="true" />
                      : <Eye size={18} aria-hidden="true" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#711871] px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-purple-900/15 transition hover:bg-[#5c155c] focus:outline-none focus:ring-4 focus:ring-purple-200 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign in"}
                {!loading && <ArrowRight size={17} aria-hidden="true" />}
              </button>
            </form>

            <p className="mt-8 text-center text-xs text-slate-400">
              Laboratory Information System · Authorized access only
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Login;
