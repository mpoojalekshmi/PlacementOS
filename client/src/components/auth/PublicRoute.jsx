import {
  Navigate,
  Outlet,
} from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";
import AuthLoader from "./AuthLoader";

export default function PublicRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <AuthLoader />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}