
import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Search,
  UserPlus,
  Users,
  RefreshCw,
  Edit,
  Eye,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";

function PatientList() {
  const location = useLocation();

  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);

  const fetchPatients = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get("/patients", {
        params: {
          search,
          page,
          limit: 10,
        },
      });

      setPatients(response.data.patients || []);
      setTotal(response.data.total || 0);
      setPages(response.data.pages || 1);
    } catch (error) {
      console.error("Fetch patients error:", error);

      toast.error(
        error.response?.data?.message || "Unable to load patients"
      );
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    const timer = setTimeout(fetchPatients, 300);
    return () => clearTimeout(timer);
  }, [fetchPatients]);

  useEffect(() => {
    if (location.state?.registered) {
      toast.success(
        `Patient ${location.state.patientId} registered successfully`
      );

      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Patient Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View, search and manage registered laboratory patients.
          </p>
        </div>

        <Link
          to="/patients/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <UserPlus size={18} />
          Register New Patient
        </Link>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
            <Users size={25} />
          </div>

          <div>
            <p className="text-sm text-slate-500">Total Registered Patients</p>
            <h2 className="mt-1 text-2xl font-bold text-slate-800">
              {total}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="rounded-xl bg-green-100 p-3 text-green-600">
            <UserPlus size={25} />
          </div>

          <div>
            <p className="text-sm text-slate-500">Current Page Records</p>
            <h2 className="mt-1 text-2xl font-bold text-slate-800">
              {patients.length}
            </h2>
          </div>
        </div>
      </div>

      {/* Table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-slate-800">
              Registered Patients
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Search by patient ID, name or phone number.
            </p>
          </div>

          <div className="flex w-full items-center gap-2 rounded-lg border border-slate-300 px-3 sm:max-w-sm">
            <Search size={18} className="shrink-0 text-slate-400" />

            <input
              value={search}
              onChange={handleSearch}
              placeholder="Search patients..."
              className="w-full py-3 text-sm outline-none"
            />

            <button
              type="button"
              onClick={fetchPatients}
              disabled={loading}
              title="Refresh patients"
              className="text-slate-500 hover:text-blue-600 disabled:opacity-50"
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">Patient ID</th>
                <th className="px-5 py-4">Patient Name</th>
                <th className="px-5 py-4">Gender</th>
                <th className="px-5 py-4">Date of Birth</th>
                <th className="px-5 py-4">Phone</th>
                <th className="px-5 py-4">Blood Group</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-5 py-12 text-center text-slate-500">
                    Loading patient records...
                  </td>
                </tr>
              ) : patients.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-5 py-12 text-center">
                    <Users className="mx-auto mb-3 text-slate-300" size={35} />
                    <p className="font-medium text-slate-600">
                      No patients found
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      Register a new patient or change your search.
                    </p>
                  </td>
                </tr>
              ) : (
                patients.map((patient) => (
                  <tr key={patient._id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 text-sm font-semibold text-blue-600">
                      {patient.patientId}
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-slate-800">
                        {patient.fullName}
                      </p>
                      <p className="text-xs text-slate-400">
                        {patient.email || "No email"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {patient.gender}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {new Date(patient.dateOfBirth).toLocaleDateString()}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {patient.phone}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {patient.bloodGroup}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Link
                          to={`/patients/${patient._id}`}
                          title="View patient"
                          className="text-slate-500 hover:text-blue-600"
                        >
                          <Eye size={18} />
                        </Link>

                        <Link
                          to={`/patients/${patient._id}/edit`}
                          title="Edit patient"
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Edit size={18} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-4">
          <p className="text-sm text-slate-500">
            Page {page} of {pages} · {total} total patients
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <button
              type="button"
              disabled={page >= pages || loading}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default PatientList;