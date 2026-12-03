
import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  TestTube,
  Package,
  FileText,
  Settings,
  Activity,
  X,
} from "lucide-react";
import { hasPageAccess } from "../../auth/roleAccess";

const menuItems = [
  { title: "Dashboard", path: "/dashboard", page: "dashboard", icon: LayoutDashboard },
  { title: "Patients", path: "/patients", page: "patients", icon: Users },
  { title: "Test Catalog", path: "/tests", page: "tests", icon: TestTube },
  { title: "Test Orders", path: "/orders", page: "orders", icon: ClipboardList },
  { title: "Sample Management", path: "/samples", page: "samples", icon: Package },
  { title: "Results", path: "/results", page: "results", icon: FileText },
  { title: "Reports", path: "/reports", page: "reports", icon: FileText },
  { title: "Settings", path: "/settings", page: "settings", icon: Settings },
  { title: "User Management", path: "/users", page: "users", icon: Users },
];

function Sidebar({ isOpen, onClose }) {
  const role = useSelector((state) => state.auth.user?.role);
  const visibleMenuItems = menuItems.filter((item) =>
    hasPageAccess(role, item.page)
  );

  return (
    <aside
      aria-label="Main navigation"
      className={`fixed inset-y-0 left-0 z-50 flex w-72 shrink-0 flex-col bg-gradient-to-b from-[#481448] to-[#240824] text-white shadow-xl transition-transform duration-300 lg:static lg:min-h-screen lg:w-64 lg:translate-x-0 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5 lg:px-6 lg:py-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-white/10 p-2.5 text-white ring-1 ring-white/15">
            <Activity size={24} aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-bold text-lg">LIS System</h1>
            <p className="mt-0.5 text-xs text-purple-200/75">
              Laboratory Management
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="rounded-lg p-2 text-purple-100 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:hidden"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <nav className="flex-1 space-y-2 overflow-y-auto p-4">
        <p className="mb-4 px-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-purple-200/55">
          Main Menu
        </p>

        {visibleMenuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              aria-label={item.title}
              title={item.title}
              onClick={onClose}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-4 py-3 transition-colors duration-150 ${
                  isActive
                    ? "bg-white text-[#711871] shadow-md shadow-black/10"
                    : "text-purple-100/75 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon size={19} strokeWidth={2} aria-hidden="true" />
              <span className="text-sm font-medium">
                {item.title}
              </span>
            </NavLink>
          );
        })}
      </nav>

      <div className="hidden border-t border-white/10 p-4 lg:block">
        <p className="text-xs text-purple-100/65">
          Standalone Laboratory Information System
        </p>
        <p className="mt-1 text-xs text-purple-200/45">
          Version 1.0
        </p>
      </div>
    </aside>
  );
}

export default Sidebar;
