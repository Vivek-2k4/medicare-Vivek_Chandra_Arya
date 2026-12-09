import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return <div style={{ padding: "40px", textAlign: "center" }}>
      Loading...
    </div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const dashboardRoutes = {
      ADMIN: "/dashboard/admin",
      DOCTOR: "/dashboard/doctor",
      PATIENT: "/dashboard/patient",
      PHARMACIST: "/dashboard/pharmacist",
    };

    return <Navigate to={dashboardRoutes[user.role] || "/"} replace />;
  }

  return children;
}

export default ProtectedRoute;