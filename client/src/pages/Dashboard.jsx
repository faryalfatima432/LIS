import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FlaskConical,
  RefreshCw,
  UserRound,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { hasPageAccess } from "../auth/roleAccess";

const cards = [
  {
    key: "patients",
    title: "Registered patients",
    description: "Active patient records",
    icon: Users,
    tone: "bg-purple-50 text-[#711871]",
    to: "/patients",
    page: "patients",
  },
  {
    key: "orders",
    title: "Test orders",
    description: "Open and completed orders",
    icon: ClipboardList,
    tone: "bg-violet-50 text-violet-700",
    to: "/orders",
    page: "orders",
  },
  {
    key: "pendingSamples",
    title: "Active samples",
    description: "Samples in the lab workflow",
    icon: FlaskConical,
    tone: "bg-amber-50 text-amber-700",
    to: "/samples",
    page: "samples",
  },
  {
    key: "verifiedResults",
    title: "Verified results",
    description: "Approved laboratory reports",
    icon: CheckCircle2,
    tone: "bg-emerald-50 text-emerald-700",
    to: "/results",
    page: "results",
  },
];

const activityIcon = (type) => {
  if (type === "result") return CheckCircle2;
  if (type === "sample") return FlaskConical;
  return ClipboardList;
};

const formatDate = (date) => {
  if (!date) return "Recently";
  const parsedDate = new Date(date);
  return Number.isNaN(parsedDate.getTime())
    ? "Recently"
    : parsedDate.toLocaleString();
};

function Dashboard() {
  const user = useSelector((state) => state.auth.user);
  const role = user?.role;
  const [summary, setSummary] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadDashboard = useCallback(async () => {
    const response = await api.get("/dashboard/summary");
    return {
      summary: response.data.summary,
      recentActivity: response.data.recentActivity || [],
    };
  }, []);

  useEffect(() => {
    let active = true;

    loadDashboard()
      .then((data) => {
        if (!active) return;
        setSummary(data.summary);
        setRecentActivity(data.recentActivity);
        setErrorMessage("");
      })
      .catch((error) => {
        if (!active) return;
        const message =
          error.response?.data?.message || "Unable to load dashboard data.";
        setErrorMessage(message);
        toast.error(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadDashboard]);

  const refreshDashboard = async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const data = await loadDashboard();
      setSummary(data.summary);
      setRecentActivity(data.recentActivity);
    } catch (error) {
      const message =
        error.response?.data?.message || "Unable to load dashboard data.";
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const roleName = user?.role?.replaceAll("_", " ") || "team member";
  const visibleCards = cards.filter((card) =>
    hasPageAccess(role, card.page)
  );
  const visibleActivity = recentActivity.filter((item) =>
    hasPageAccess(
      role,
      item.type === "order" ? "orders" : item.type === "sample" ? "samples" : "results"
    )
  );
  const quickActions = [
    ["Register patient", "/patients/new", UserRound, "patients"],
    ["Create test order", "/orders/new", ClipboardList, "orders"],
    ["Review samples", "/samples", FlaskConical, "samples"],
    ["Manage results", "/results", CheckCircle2, "results"],
  ].filter(([, , , page]) => hasPageAccess(role, page));

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#481448] via-[#711871] to-[#963b96] px-6 py-7 text-white shadow-lg shadow-purple-900/10 sm:px-8 sm:py-9">
        <div className="pointer-events-none absolute -right-8 -top-20 h-64 w-64 rounded-full border-[36px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-28 right-40 h-56 w-56 rounded-full bg-white/5 blur-2xl" />
        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/85 ring-1 ring-white/15">
              <Activity size={14} />
              Laboratory operations
            </p>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Good day, {user?.fullName?.split(" ")[0] || "there"}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-purple-100/80">
              Your workspace shows the modules and activity assigned to your role.
            </p>
          </div>
          <button
            type="button"
            onClick={refreshDashboard}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/15 disabled:opacity-60 sm:self-auto"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {visibleCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.key}
              to={card.to}
              className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-purple-200 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {card.title}
                  </p>
                  <p className="mt-3 text-3xl font-bold tracking-tight text-slate-800">
                    {loading ? (
                      <span className="inline-block h-9 w-14 animate-pulse rounded-lg bg-slate-100" />
                    ) : (
                      summary?.[card.key] ?? "—"
                    )}
                  </p>
                  <p className="mt-2 text-xs text-slate-400">
                    {card.description}
                  </p>
                </div>
                <div className={`rounded-2xl p-3 ${card.tone}`}>
                  <Icon size={22} />
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold text-slate-400 transition group-hover:text-[#711871]">
                <span>View details</span>
                <ArrowRight size={15} />
              </div>
            </Link>
          );
        })}
      </section>

      {errorMessage && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-sm text-red-700">{errorMessage}</p>
          <button
            type="button"
            onClick={refreshDashboard}
            className="text-sm font-semibold text-red-800 underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm xl:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-purple-50 p-2.5 text-[#711871]">
                <Activity size={19} />
              </div>
              <div>
                <h2 className="font-semibold text-slate-800">
                  Recent activity
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Latest orders, sample changes, and result updates
                </p>
              </div>
            </div>
          </div>

          {loading && visibleActivity.length === 0 ? (
            <div className="space-y-4 p-6">
              {[1, 2, 3].map((item) => (
                <div key={item} className="flex animate-pulse gap-3">
                  <div className="h-10 w-10 rounded-xl bg-slate-100" />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="h-3 w-1/3 rounded bg-slate-100" />
                    <div className="h-3 w-1/2 rounded bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : visibleActivity.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-50 text-[#711871]">
                <Clock3 size={22} />
              </div>
              <p className="font-medium text-slate-700">No activity yet</p>
              <p className="mt-1 text-sm text-slate-500">
                Relevant orders and laboratory updates will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {visibleActivity.map((item) => {
                const Icon = activityIcon(item.type);
                const activityPath =
                  item.type === "result"
                    ? "/results"
                    : item.type === "sample"
                      ? "/samples"
                      : "/orders";
                return (
                  <Link
                    key={item.id}
                    to={activityPath}
                    className="flex items-center gap-3 px-5 py-4 transition hover:bg-purple-50/40 sm:gap-4 sm:px-6"
                  >
                    <div className="rounded-xl bg-purple-50 p-2.5 text-[#711871]">
                      <Icon size={18} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {item.title}
                      </p>
                      <p className="mt-1 truncate text-xs text-slate-500">
                        {item.detail}
                      </p>
                    </div>
                    <p className="hidden shrink-0 text-xs text-slate-400 sm:block">
                      {formatDate(item.createdAt)}
                    </p>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <div className="space-y-5">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="font-semibold text-slate-800">Quick actions</h2>
            <p className="mt-1 text-xs text-slate-500">
              Common tasks for your laboratory
            </p>
            <div className="mt-4 space-y-2">
              {quickActions.map(([label, path, Icon]) => (
                <Link
                  key={path}
                  to={path}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 px-3 py-3 text-sm font-medium text-slate-700 transition hover:border-purple-100 hover:bg-purple-50/60 hover:text-[#711871]"
                >
                  <Icon size={17} className="text-[#711871]" />
                  <span className="flex-1">{label}</span>
                  <ArrowRight size={15} className="text-slate-300" />
                </Link>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-purple-100 bg-gradient-to-br from-purple-50 to-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2 text-[#711871]">
              <UserRound size={18} />
              <h2 className="font-semibold">Your workspace</h2>
            </div>
            <p className="mt-4 text-sm font-semibold text-slate-800">
              {user?.fullName || "User"}
            </p>
            <p className="mt-1 break-all text-xs text-slate-500">
              {user?.email || "No email available"}
            </p>
            <div className="mt-4 flex items-center justify-between border-t border-purple-100 pt-4 text-sm">
              <span className="text-slate-500">Role</span>
              <span className="capitalize font-semibold text-[#711871]">
                {roleName}
              </span>
            </div>
            {summary?.users !== null && summary?.users !== undefined && (
              <Link
                to="/users"
                className="mt-4 flex items-center justify-between rounded-xl bg-white px-3 py-3 text-sm font-medium text-slate-700 ring-1 ring-purple-100 transition hover:text-[#711871]"
              >
                <span>{summary.users} active team accounts</span>
                <ArrowDownRight size={16} />
              </Link>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
