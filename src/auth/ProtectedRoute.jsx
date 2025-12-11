import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";

export default function ProtectedRoute({ children }) {
  const [checking, setChecking] = useState(true);
  const [valid, setValid] = useState(false);

  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tokenFromURL = params.get("token");

    // ⭐ Capture Google OAuth token BEFORE checking
    if (tokenFromURL) {
      localStorage.setItem("token", tokenFromURL);

      // Clean URL, then allow rendering children
      window.history.replaceState({}, "", "/home");
    }

    const token = localStorage.getItem("token");

    if (token) {
      setValid(true);
    } else {
      setValid(false);
    }

    setChecking(false);
  }, [location]);

  if (checking) return null;

  if (!valid) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
