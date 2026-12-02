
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

function Sidebar() {
  const role = useSelector((state) => state.auth.user?.role);
  const visibleMenuItems = menuItems.filter((item) =>
    hasPageAccess(role, item.page)
  );

  return (
    <aside className="flex min-h-screen w-[72px] shrink-0 flex-col bg-gradient-to-b from-[#481448] to-[#240824] text-white shadow-xl md:w-20 lg:w-64">
      <div className="border-b border-white/10 px-2 py-6 lg:px-6">
        <div className="flex items-center justify-center gap-3 lg:justify-start">
          <div className="rounded-xl bg-white/10 p-2.5 text-white ring-1 ring-white/15">
            <Activity size={24} />
          </div>
          <div className="hidden lg:block">
            <h1 className="font-bold text-lg">LIS System</h1>
            <p className="mt-0.5 text-xs text-purple-200/75">
              Laboratory Management
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-2 overflow-y-auto p-4">
        <p className="mb-4 hidden px-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-purple-200/55 lg:block">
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
              className={({ isActive }) =>
                `group flex items-center justify-center gap-3 rounded-xl px-2 py-3 transition-colors duration-150 lg:justify-start lg:px-4 ${
                  isActive
                    ? "bg-white text-[#711871] shadow-md shadow-black/10"
                    : "text-purple-100/75 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon size={19} strokeWidth={2} />
              <span className="hidden text-sm font-medium lg:inline">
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
