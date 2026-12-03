import { Navigate, Outlet } from "react-router-dom";
import { useEffect, useState } from "react";

export default function ProtectedRoute() {
  const token = localStorage.getItem("token");
  const [authenticated, setAuthenticated] = useState(null);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    async function checkAuth() {
      try {
        const response = await fetch("/api/users/login/", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ token }),
          signal: controller.signal,
        });
        const data = await response.json();
        if (!controller.signal.aborted) setAuthenticated(response.ok && data.error === "");
      } catch {
        if (!controller.signal.aborted) setAuthenticated(false);
      }
    }
    checkAuth();
    return () => controller.abort();
  }, [token]);

  if (!token || authenticated === false) return <Navigate to="/login" replace />;
  if (authenticated === null) return <p className="route-status" role="status">Checking your session…</p>;
  return <Outlet />;
}
