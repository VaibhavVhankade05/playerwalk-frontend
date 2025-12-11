import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function GoogleOAuthHandler() {
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (token) {
      localStorage.setItem("token", token);

      // remove token from URL
      window.history.replaceState({}, "", "/home");

      navigate("/home", { replace: true });
    } else {
      navigate("/login", { replace: true });
    }
  }, []);

  return <div style={{ color: "white" }}>Logging in...</div>;
}
