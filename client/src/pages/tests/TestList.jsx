
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Search,
  RefreshCw,
  FlaskConical,
  ChevronLeft,
  ChevronRight,
  Eye,
  Plus,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";

const categories = [
  "CBC",
  "Biochemistry",
  "Urine",
  "Immunoassay",
  "Microbiology",
  "Serology",
  "Other",
];

const TestList = () => {
  const navigate = useNavigate();
  const role = useSelector((state) => state.auth.user?.role);
  const canManageTests = ["super_admin", "lab_admin"].includes(role);

  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("active");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    pages: 1,
  });

  // Delay search requests while the user is typing.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchTests = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get("/tests", {
        params: {
          search,
          category,
          status,
          page,
          limit: 10,
        },
      });

      if (response.data.success) {
        setTests(response.data.tests || []);
        setPagination({
          total: response.data.total || 0,
          pages: response.data.pages || 1,
        });
      } else {
        setTests([]);
        toast.error(response.data.message || "Unable to load tests.");
      }
    } catch (error) {
      setTests([]);

      const statusCode = error.response?.status;

      if (statusCode === 401) {
        toast.error("Session expired. Please log in again.");
      } else if (statusCode === 403) {
        toast.error("You do not have permission to view the test catalog.");
      } else {
        toast.error(
          error.response?.data?.message || "Unable to connect to the server."
        );
      }
    } finally {
      setLoading(false);
    }
  }, [search, category, status, page]);

  useEffect(() => {
    fetchTests();
  }, [fetchTests]);

  const handleCategoryChange = (value) => {
    setCategory(value);
    setPage(1);
  };

  const handleStatusChange = (value) => {
    setStatus(value);
    setPage(1);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-PK", {
      style: "currency",
      currency: "PKR",
      maximumFractionDigits: 0,
    }).format(price || 0);
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <FlaskConical size={16} />
            <span>Laboratory</span>
            <span>/</span>
            <span>Test Catalog</span>
          </div>

          <h1 className="mt-2 text-2xl font-bold text-gray-800">
            Test Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage laboratory tests, categories, prices and parameters.
          </p>
        </div>

        {canManageTests && (
          <button
            onClick={() => navigate("/tests/new")}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Add New Test
          </button>
        )}
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Matching Tests</p>
          <p className="mt-2 text-2xl font-bold text-gray-800">
            {pagination.total}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Current Page</p>
          <p className="mt-2 text-2xl font-bold text-gray-800">{page}</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Pages</p>
          <p className="mt-2 text-2xl font-bold text-gray-800">
            {pagination.pages}
          </p>
        </div>
      </div>

      {/* Search and filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search test name, code or specimen..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={category}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="">All Categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="active">Active Tests</option>
            <option value="inactive">Inactive Tests</option>
            <option value="all">All Tests</option>
          </select>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            onClick={fetchTests}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {/* Test table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-5 py-4">
          <h2 className="font-semibold text-gray-800">Laboratory Test List</h2>
          <p className="mt-1 text-xs text-gray-500">
            {pagination.total} matching test(s)
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-5 py-4">Test</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Specimen</th>
                <th className="px-5 py-4">Parameters</th>
                <th className="px-5 py-4">Price</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-5 py-12 text-center text-gray-500">
                    Loading laboratory tests...
                  </td>
                </tr>
              ) : tests.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-5 py-12 text-center">
                    <FlaskConical
                      size={32}
                      className="mx-auto mb-3 text-gray-300"
                    />
                    <p className="font-medium text-gray-700">
                      No tests found
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              ) : (
                tests.map((test) => (
                  <tr key={test._id} className="transition hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-800">
                        {test.testName}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {test.testCode}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                        {test.category}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {test.specimen}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {test.parameters?.length || 0}
                    </td>

                    <td className="px-5 py-4 font-medium text-gray-800">
                      {formatPrice(test.price)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          test.isActive
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {test.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => navigate(`/tests/${test._id}`)}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-gray-500">
            Page {page} of {pagination.pages}
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((current) => Math.max(current - 1, 1))}
              disabled={page <= 1 || loading}
              className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="min-w-10 text-center text-sm font-medium text-gray-700">
              {page}
            </span>

            <button
              onClick={() =>
                setPage((current) =>
                  Math.min(current + 1, pagination.pages)
                )
              }
              disabled={page >= pagination.pages || loading}
              className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestList;
