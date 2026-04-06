import { Navigate } from "react-router-dom";
import { isAuthenticated, getStoredUser } from "../utils/auth";
import { rolePaths } from "../utils/roleMap";

export default function ProtectedRoute({ children, allowedRoles }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  const user = getStoredUser();

  if (allowedRoles?.length && !allowedRoles.includes(user?.role_name)) {
    return <Navigate to={rolePaths[user?.role_name] || "/login"} replace />;
  }

  return children;
}
