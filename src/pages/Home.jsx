import React, { useEffect, useState, useRef } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/home/Sidebar";
import Post from "../components/home/Post";
import Footer from "../components/Footer";
import "../styles/home.css";
import Live from "../components/home/Live";

export default function Home() {
  const [showFooter, setShowFooter] = useState(true);
  const lastScroll = useRef(0);

  // GOOGLE TOKEN CAPTURE
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (token) {
      localStorage.setItem("token", token);

      // remove token from URL
      window.history.replaceState({}, "", "/home");
    }
  }, []);

  useEffect(() => {
    let ticking = false;

    const update = () => {
      const current = window.scrollY;

      if (Math.abs(current - lastScroll.current) > 10) {
        if (current > lastScroll.current) {
          setShowFooter(true);
        } else {
          setShowFooter(false);
        }
        lastScroll.current = current;
      }

      ticking = false;
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div>
      <Navbar />
      <Live />

      <div className="container mt-5" style={{ marginBottom: "100px" }}>
        <div className="row justify-content-center">
          <div className="col-4 sidebar-scroll">
            <Sidebar />
          </div>

          <div className="col-8 post-scroll">
            <Post />
          </div>
        </div>
      </div>

      <div className={showFooter ? "footer-visible" : "footer-hidden"}>
        <Footer />
      </div>
    </div>
  );
}
