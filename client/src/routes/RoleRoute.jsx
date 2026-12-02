import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { hasPageAccess } from "../auth/roleAccess";

const RoleRoute = ({ page, children }) => {
  const role = useSelector((state) => state.auth.user?.role);

  return hasPageAccess(role, page)
    ? children
    : <Navigate to="/dashboard" replace />;
};

export default RoleRoute;
