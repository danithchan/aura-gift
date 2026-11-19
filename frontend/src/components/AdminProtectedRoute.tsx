import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const AdminProtectedRoute = () => {
  const { adminUser } = useAuth();

  // ==========================================
  // GET ADMIN TOKEN
  // ==========================================
  const token = localStorage.getItem("admin_token");

  // ==========================================
  // NOT LOGGED IN AS ADMIN
  // ==========================================
  if (!token || !adminUser) {
    return (
      <Navigate
        to="/admin/login"
        replace
      />
    );
  }

  // ==========================================
  // NOT ADMIN
  // ==========================================
  if (adminUser.role !== "ADMIN") {
    return (
      <Navigate
        to="/"
        replace
      />
    );
  }

  // ==========================================
  // ADMIN
  // ==========================================
  return <Outlet />;
};

export default AdminProtectedRoute;