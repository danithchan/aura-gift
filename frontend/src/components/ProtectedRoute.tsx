import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute() {
  const { user } = useAuth();

  const customerToken =
    localStorage.getItem("customer_token");

  // ==========================================
  // CUSTOMER NOT LOGGED IN
  // ==========================================

  if (!user || !customerToken) {
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  // ==========================================
  // PREVENT ADMIN FROM USING CUSTOMER AREA
  // ==========================================

  if (user.role === "ADMIN") {
    return (
      <Navigate
        to="/admin"
        replace
      />
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;