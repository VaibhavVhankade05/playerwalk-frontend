import { useNavigate } from "react-router-dom";
import "../styles/navbar.css";

export default function Navbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    // Clear authentication data
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    // Redirect to login page
    navigate("/login");
  };

  return (
    <>
      <nav className="navbar px-3">
        <div className="navbar-content">
          <div className="logo ms-2">PlayerWalk</div>
          <sub className="live-wrapper">
            <div className="live-tag ms-2 p-2">Cricket</div>
          </sub>
        </div>
        <div>
          <button onClick={handleLogout} className="orange-btn">
            <i className="fa-solid fa-right-from-bracket"></i>
          </button>
        </div>
      </nav>
    </>
  );
}
