
import { useLocation, Link } from "react-router-dom";

const pageNames = {
  "/patients": "Patient Management",
  "/tests": "Test Catalog",
  "/orders": "Test Orders",
  "/samples": "Sample Management",
  "/reports": "Laboratory Reports",
  "/settings": "System Settings",
};

function NotFound() {
  const location = useLocation();
  const title = pageNames[location.pathname] || "Page Not Found";

  return (
    <div className="bg-white rounded-xl p-10 text-center border">
      <h1 className="text-2xl font-bold text-slate-800">
        {title}
      </h1>

      <p className="text-slate-500 mt-3">
        This module will be developed in an upcoming LIS phase.
      </p>

      <Link
        to="/dashboard"
        className="inline-block mt-6 bg-blue-600 text-white px-5 py-2 rounded-lg"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}

export default NotFound;
