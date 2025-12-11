import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import axios from "axios";
import BASE_URL from "../config";

export default function GuestRoute({ children }) {
  const [checking, setChecking] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const check = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoggedIn(false);
        setChecking(false);
        return;
      }

      try {
        const res = await axios.get(`${BASE_URL}/auth/validate-token`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setLoggedIn(res.status === 200);
      } catch {
        setLoggedIn(false);
      }

      setChecking(false);
    };

    check();
  }, []);

  if (checking) return null;
  if (loggedIn) return <Navigate to="/home" replace />;

  return children;
}
