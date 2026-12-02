import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Check,
  CircleUserRound,
  KeyRound,
  Plus,
  Save,
  Shield,
  UserPlus,
  Users as UsersIcon,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";

const roles = [
  ["lab_admin", "Lab administrator"],
  ["receptionist", "Receptionist"],
  ["lab_technician", "Lab technician"],
  ["pathologist", "Pathologist"],
  ["phlebotomist", "Phlebotomist"],
  ["super_admin", "Super administrator"],
];

const emptyForm = {
  fullName: "",
  email: "",
  role: "receptionist",
  password: "",
  confirmPassword: "",
};

const roleLabel = (role) =>
  roles.find(([value]) => value === role)?.[1] ||
  role?.replaceAll("_", " ") ||
  "Unknown role";

const Users = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const currentUserId = useSelector((state) => state.auth.user?.id);

  const fetchUsers = useCallback(async () => {
    try {
      const response = await api.get("/users");
      setUsers(response.data.users || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    api.get("/users")
      .then((response) => {
        if (active) setUsers(response.data.users || []);
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error.response?.data?.message || "Unable to load users."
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

  useEffect(() => {
    const requestedUserId = searchParams.get("user");
    if (!requestedUserId || users.length === 0 || editingUser) return;

    const requestedUser = users.find((user) => user.id === requestedUserId);
    if (requestedUser) openEdit(requestedUser);
    setSearchParams({}, { replace: true });
  }, [searchParams, users, editingUser, setSearchParams]);

  const closeEditor = () => {
    setEditingUser(null);
    setForm(emptyForm);
  };

  const openCreate = () => {
    setEditingUser(false);
    setForm(emptyForm);
  };

  function openEdit(user) {
    setEditingUser(user);
    setForm({
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      password: "",
      confirmPassword: "",
    });
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (form.password && form.password.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      toast.error("Password confirmation does not match.");
      return;
    }

    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      role: form.role,
      ...(form.password
        ? {
            password: form.password,
            confirmPassword: form.confirmPassword,
          }
        : {}),
    };

    try {
      setSaving(true);
      if (editingUser) {
        await api.put(`/users/${editingUser.id}`, payload);
        toast.success("User account updated.");
      } else {
        await api.post("/users", payload);
        toast.success("User account created.");
      }

      closeEditor();
      await fetchUsers();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to save user account."
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleUserStatus = async (user) => {
    const willDeactivate = user.isActive;
    if (
      willDeactivate &&
      !window.confirm(
        `Deactivate ${user.fullName}'s account? They will no longer be able to sign in. Historical records will be preserved.`
      )
    ) {
      return;
    }

    try {
      if (willDeactivate) {
        await api.delete(`/users/${user.id}`);
        toast.success("Account deactivated; historical records are preserved.");
      } else {
        await api.put(`/users/${user.id}`, { isActive: true });
        toast.success("Account reactivated.");
      }
      await fetchUsers();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update account status."
      );
    }
  };

  const filteredUsers = users.filter((user) =>
    [user.fullName, user.email, roleLabel(user.role)]
      .join(" ")
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );
  const activeUsers = users.filter((user) => user.isActive).length;

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100";

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-[#711871]">
            <Shield size={14} />
            Super administrator
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">
            User management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create team accounts, assign roles, and manage account access.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <UserPlus size={17} />
          Add user
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Total accounts", users.length, UsersIcon],
          ["Active accounts", activeUsers, Check],
          ["Inactive accounts", users.length - activeUsers, X],
        ].map(([label, value, Icon]) => (
          <div
            key={label}
            className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="rounded-xl bg-purple-50 p-3 text-[#711871]">
              <Icon size={20} />
            </div>
            <div>
              <p className="text-sm text-slate-500">{label}</p>
              <p className="mt-1 text-2xl font-bold text-slate-800">{value}</p>
            </div>
          </div>
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-800">Team accounts</h2>
            <p className="mt-1 text-sm text-slate-500">
              Roles grant access to specific laboratory workflows.
            </p>
          </div>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, email or role"
            className={`${inputClass} sm:max-w-xs`}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-4">Team member</th>
                <th className="px-5 py-4">Role</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Account created</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-5 py-12 text-center text-slate-500">
                    Loading team accounts...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-5 py-12 text-center text-slate-500">
                    No user accounts match this search.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="transition hover:bg-purple-50/30">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-full bg-purple-50 p-2 text-[#711871]">
                          <CircleUserRound size={19} />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">
                            {user.fullName}
                          </p>
                          <p className="text-xs text-slate-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-slate-700">
                      {roleLabel(user.role)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          user.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-500">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(user)}
                          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-purple-200 hover:bg-purple-50 hover:text-[#711871]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleUserStatus(user)}
                          disabled={user.id === currentUserId && user.isActive}
                          title={
                            user.id === currentUserId && user.isActive
                              ? "You cannot deactivate your own account."
                              : undefined
                          }
                          className={`rounded-lg px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                            user.isActive
                              ? "border border-red-100 text-red-600 hover:bg-red-50"
                              : "border border-emerald-100 text-emerald-700 hover:bg-emerald-50"
                          }`}
                        >
                          {user.isActive ? "Deactivate" : "Reactivate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {editingUser !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) closeEditor();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="user-form-title"
            className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between bg-gradient-to-r from-[#711871] to-[#963b96] px-6 py-5 text-white">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-white/70">
                  Team account
                </p>
                <h2 id="user-form-title" className="mt-1 text-xl font-bold">
                  {editingUser ? "Edit user" : "Create user"}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeEditor}
                disabled={saving}
                aria-label="Close user form"
                className="rounded-lg p-2 text-white/80 transition hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-sm font-semibold text-slate-700">
                  Full name
                  <input
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    className={inputClass}
                    minLength={2}
                    maxLength={100}
                    required
                  />
                </label>
                <label className="space-y-2 text-sm font-semibold text-slate-700">
                  Email address
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    className={inputClass}
                    maxLength={254}
                    required
                  />
                </label>
                <label className="space-y-2 text-sm font-semibold text-slate-700 sm:col-span-2">
                  Assigned role
                  <select
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    className={inputClass}
                    disabled={editingUser?.id === currentUserId}
                    required
                  >
                    {roles.map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                  {editingUser?.id === currentUserId && (
                    <p className="text-xs font-normal text-slate-500">
                      Your own role is protected and cannot be changed here.
                    </p>
                  )}
                </label>
              </div>

              <div className="rounded-2xl border border-purple-100 bg-purple-50/60 p-5">
                <div className="mb-2 flex items-center gap-2 text-[#711871]">
                  <KeyRound size={17} />
                  <h3 className="text-sm font-semibold">
                    {editingUser ? "Reset password (optional)" : "Initial password"}
                  </h3>
                </div>
                {editingUser && (
                  <p className="mb-4 text-xs leading-relaxed text-slate-500">
                    Passwords cannot be viewed. Leave both fields blank to
                    keep the current password.
                  </p>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2 text-sm font-semibold text-slate-700">
                    {editingUser ? "New password" : "Password"}
                    <input
                      type="password"
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      className={inputClass}
                      minLength={8}
                      maxLength={128}
                      autoComplete="new-password"
                      required={!editingUser}
                    />
                  </label>
                  <label className="space-y-2 text-sm font-semibold text-slate-700">
                    Confirm password
                    <input
                      type="password"
                      name="confirmPassword"
                      value={form.confirmPassword}
                      onChange={handleChange}
                      className={inputClass}
                      minLength={8}
                      maxLength={128}
                      autoComplete="new-password"
                      required={!editingUser || Boolean(form.password)}
                    />
                  </label>
                </div>
              </div>

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={closeEditor}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                >
                  {editingUser ? <Save size={17} /> : <Plus size={17} />}
                  {saving
                    ? "Saving..."
                    : editingUser
                      ? "Save user"
                      : "Create user"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
};

export default Users;
