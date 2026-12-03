
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { useEffect } from "react";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";

import PatientList from "./pages/patients/PatientList";
import PatientRegister from "./pages/patients/PatientRegister";
import PatientDetails from "./pages/patients/PatientDetails";
import TestList from "./pages/tests/TestList";
import TestForm from "./pages/tests/TestForm";
import OrderList from "./pages/orders/OrderList";
import CreateOrder from "./pages/orders/CreateOrder";
import OrderDetails from "./pages/orders/OrderDetails";
import SampleList from "./pages/samples/SampleList";
import SampleDetails from "./pages/samples/SampleDetails";
import ResultEntry from "./pages/results/ResultEntry";
import ResultList from "./pages/results/ResultList";
import ResultDetails from "./pages/results/ResultDetails";
import ReportList from "./pages/reports/ReportList";
import ProtectedRoute from "./routes/ProtectedRoute";
import RoleRoute from "./routes/RoleRoute";
import Settings from "./pages/settings/Settings";
import Profile from "./pages/Profile";
import Users from "./pages/Users";
import DashboardLayout from "./layouts/DashboardLayout";


function App() {
  const { pathname } = useLocation();
  const isAuthenticated = useSelector(
    (state) => state.auth.isAuthenticated
  );

  useEffect(() => {
    const routeTitles = [
      [/^\/login\/?$/, "Sign In"],
      [/^\/dashboard\/?$/, "Dashboard"],
      [/^\/profile\/?$/, "My Profile"],
      [/^\/users\/?$/, "User Management"],
      [/^\/patients\/new\/?$/, "Patient Registration"],
      [/^\/patients\/[^/]+\/edit\/?$/, "Edit Patient"],
      [/^\/patients\/[^/]+\/?$/, "Patient Details"],
      [/^\/patients\/?$/, "Patient Management"],
      [/^\/tests\/new\/?$/, "Add Laboratory Test"],
      [/^\/tests\/[^/]+\/?$/, "Laboratory Test Details"],
      [/^\/tests\/?$/, "Test Catalog"],
      [/^\/orders\/new\/?$/, "Create Test Order"],
      [/^\/orders\/[^/]+\/?$/, "Order Details"],
      [/^\/orders\/?$/, "Test Orders"],
      [/^\/samples\/[^/]+\/?$/, "Sample Details"],
      [/^\/samples\/?$/, "Sample Management"],
      [/^\/results\/entry\/[^/]+\/?$/, "Enter Result"],
      [/^\/results\/[^/]+\/?$/, "Result Details"],
      [/^\/results\/?$/, "Result Management"],
      [/^\/reports\/?$/, "Report Management"],
      [/^\/settings\/?$/, "Settings"],
    ];
    const pageTitle =
      routeTitles.find(([pattern]) => pattern.test(pathname))?.[1] ||
      "Laboratory Information System";

    document.title = `${pageTitle} | LIS System`;
  }, [pathname]);

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Navigate
            to={isAuthenticated ? "/dashboard" : "/login"}
            replace
          />
        }
      />

      <Route
        path="/login"
        element={
          isAuthenticated
            ? <Navigate to="/dashboard" replace />
            : <Login />
        }
      />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />

          {/* Patient Management */}
          <Route path="/patients" element={<RoleRoute page="patients"><PatientList /></RoleRoute>} />
          <Route path="/patients/new" element={<RoleRoute page="patients"><PatientRegister /></RoleRoute>} />
          <Route path="/patients/:id" element={<RoleRoute page="patients"><PatientDetails /></RoleRoute>} />
          <Route path="/patients/:id/edit" element={<RoleRoute page="patients"><PatientDetails /></RoleRoute>} />

          {/* Test Management */}
          <Route path="/tests" element={<RoleRoute page="tests"><TestList /></RoleRoute>} />
          <Route path="/tests/new" element={<RoleRoute page="manageTests"><TestForm /></RoleRoute>} />
          <Route path="/tests/:id" element={<RoleRoute page="tests"><TestForm /></RoleRoute>} />

          {/* Order Management */}
          <Route path="/orders" element={<RoleRoute page="orders"><OrderList /></RoleRoute>} />
          <Route path="/orders/new" element={<RoleRoute page="orders"><CreateOrder /></RoleRoute>} />   
          <Route path="/orders/:id" element={<RoleRoute page="orders"><OrderDetails /></RoleRoute>} /> 

         {/* Sample Management */}
          <Route path="/samples" element={<RoleRoute page="samples"><SampleList /></RoleRoute>} />
          <Route path="/samples/:id" element={<RoleRoute page="samples"><SampleDetails /></RoleRoute>} />
          {/* Result Management */}
          <Route path="/results" element={<RoleRoute page="results"><ResultList /></RoleRoute>} />
          <Route path="/results/:id" element={<RoleRoute page="results"><ResultDetails /></RoleRoute>} />
          <Route path="/results/entry/:sampleId" element={<RoleRoute page="resultEntry"><ResultEntry /></RoleRoute>} /> 

          {/* Report Management */}
          <Route path="/reports" element={<RoleRoute page="reports"><ReportList /></RoleRoute>} />
          {/* Settings */}
          <Route path="/settings" element={<RoleRoute page="settings"><Settings /></RoleRoute>} />
          <Route path="/users" element={<RoleRoute page="users"><Users /></RoleRoute>} />
          
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;