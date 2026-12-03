import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  LogOut,
  Shield,
  UsersRound,
  UserRound,
  Menu,
} from "lucide-react";
import toast from "react-hot-toast";
import { logout } from "../../features/auth/authSlice";
import api from "../../services/api";

function Topbar({ onMenuClick }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const menuRef = useRef(null);
  const user = useSelector((state) => state.auth.user);
  const [menuOpen, setMenuOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const isSuperAdmin = user?.role === "super_admin";

  useEffect(() => {
    if (!menuOpen || !isSuperAdmin) return undefined;

    let active = true;
    api.get("/users")
      .then((response) => {
        if (active) setUsers(response.data.users || []);
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error.response?.data?.message || "Unable to load team accounts."
          );
        }
      })
      .finally(() => {
        if (active) setUsersLoading(false);
      });

    return () => {
      active = false;
    };
  }, [menuOpen, isSuperAdmin]);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const closeOnOutsideClick = (event) => {
      if (!menuRef.current?.contains(event.target)) setMenuOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  const handleLogout = () => {
    dispatch(logout());
    toast.success("Logged out successfully");
    navigate("/login");
  };

  const closeMenu = () => setMenuOpen(false);

  const toggleMenu = () => {
    if (!menuOpen && isSuperAdmin) setUsersLoading(true);
    setMenuOpen((open) => !open);
  };

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 shadow-sm backdrop-blur sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="rounded-xl border border-purple-100 bg-purple-50 p-2.5 text-[#711871] transition hover:bg-purple-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#711871] lg:hidden"
        >
          <Menu size={20} aria-hidden="true" />
        </button>
        <div className="min-w-0">
          <h2 className="truncate font-semibold tracking-tight text-slate-800">
            Laboratory Information System
          </h2>
          <p className="hidden text-xs text-slate-500 sm:block">
            Manage your laboratory operations
          </p>
        </div>
      </div>

      <div className="relative ml-3" ref={menuRef}>
        <button
          type="button"
          onClick={toggleMenu}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          className="flex items-center gap-2 rounded-xl border border-transparent py-1.5 pl-1.5 pr-2 text-left transition hover:border-purple-100 hover:bg-purple-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#711871] sm:gap-3 sm:pl-2 sm:pr-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-50 text-[#711871] ring-1 ring-purple-100">
            <UserRound size={21} />
          </div>
          <div className="hidden max-w-40 sm:block">
            <p className="truncate text-sm font-semibold text-slate-800">
              {user?.fullName || "User"}
            </p>
            <p className="truncate text-xs capitalize text-slate-500">
              {user?.role?.replaceAll("_", " ")}
            </p>
          </div>
          <ChevronDown
            size={16}
            className={`hidden text-slate-400 transition sm:block ${
              menuOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {menuOpen && (
          <div
            role="menu"
            className="absolute right-0 mt-3 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10"
          >
            <div className="border-b border-slate-100 bg-gradient-to-r from-purple-50 to-white p-4">
              <p className="truncate text-sm font-semibold text-slate-800">
                {user?.fullName || "User"}
              </p>
              <p className="mt-0.5 truncate text-xs text-slate-500">
                {user?.email || "No email available"}
              </p>
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-2.5 py-1 text-[11px] font-semibold capitalize text-[#711871]">
                <Shield size={12} />
                {user?.role?.replaceAll("_", " ")}
              </div>
            </div>

            <div className="p-2">
              <Link
                to="/profile"
                role="menuitem"
                onClick={closeMenu}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-purple-50 hover:text-[#711871]"
              >
                <UserRound size={17} />
                My profile & password
              </Link>
              {isSuperAdmin && (
                <Link
                  to="/users"
                  role="menuitem"
                  onClick={closeMenu}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-purple-50 hover:text-[#711871]"
                >
                  <UsersRound size={17} />
                  Manage user accounts
                </Link>
              )}
            </div>

            {isSuperAdmin && (
              <div className="border-t border-slate-100">
                <div className="flex items-center justify-between px-4 pb-2 pt-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Team accounts
                  </p>
                  {!usersLoading && (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                      {users.length}
                    </span>
                  )}
                </div>
                <div className="max-h-56 overflow-y-auto px-2 pb-2">
                  {usersLoading ? (
                    <p className="px-3 py-4 text-xs text-slate-400">
                      Loading accounts...
                    </p>
                  ) : users.length === 0 ? (
                    <p className="px-3 py-4 text-xs text-slate-400">
                      No team accounts found.
                    </p>
                  ) : (
                    users.map((member) => (
                      <Link
                        key={member.id}
                        to={`/users?user=${member.id}`}
                        role="menuitem"
                        onClick={closeMenu}
                        className="flex items-center gap-3 rounded-xl px-3 py-2 transition hover:bg-purple-50"
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-purple-50 text-xs font-bold text-[#711871]">
                          {member.fullName?.trim().charAt(0).toUpperCase() || "U"}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-slate-700">
                            {member.fullName}
                          </p>
                          <p className="truncate text-[11px] text-slate-400">
                            {member.email} · {member.role?.replaceAll("_", " ")}
                          </p>
                        </div>
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${
                            member.isActive ? "bg-emerald-500" : "bg-slate-300"
                          }`}
                          title={member.isActive ? "Active" : "Inactive"}
                        />
                      </Link>
                    ))
                  )}
                </div>
              </div>
            )}

            <div className="border-t border-slate-100 p-2">
              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
              >
                <LogOut size={17} />
                Sign out
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

export default Topbar;
