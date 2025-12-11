import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "../styles/profile.css";
import logo from "../assets/Logo.png";
import BASE_URL from "../config";

export default function Profile() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const authHeader = { Authorization: `Bearer ${token}` };

  const [showFooter, setShowFooter] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [userImg, setUserImg] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState(null);

  const [selectOpen, setSelectOpen] = useState(null);

  // Full form fields
  const [form, setForm] = useState({
    fullName: "",
    location: "",
    position: "",
    level: "",
    bio: "",
    org: "",
    experience: "",
    academyName: "",
    academyCategory: "",
    founded: "",
    favTeam: "",
    title: "",
  });

  //   FETCH USER PROFILE

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/user/me`, {
        headers: authHeader,
      });

      const user = res.data;

      // fill all form fields
      setForm({
        fullName: user.fullName || "",
        location: user.location || "",
        position: user.position || "",
        level: user.level || "",
        bio: user.bio || "",
        org: user.org || "",
        experience: user.experience || "",
        academyName: user.academyName || "",
        academyCategory: user.academyCategory || "",
        founded: user.founded || "",
        favTeam: user.favTeam || "",
        title: user.title || "",
      });

      // preset selected role
      if (user.appRole) setSelectedRole(user.appRole);

      // avatar
      if (user.avatarImage) {
        setUserImg(`${BASE_URL}${user.avatarImage}`);
      }
    } catch (err) {
      console.log("Failed to load profile", err);
    }
  };

  //   FOOTER SCROLL HIDE

  useEffect(() => {
    const handleScroll = () => {
      const current = window.scrollY;
      setShowFooter(!(current > lastScrollY && current > 100));
      setLastScrollY(current);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  const openModal = () => {
    setModalOpen(true);
    setStep(1);
  };

  const closeModal = () => {
    setModalOpen(false);
    setStep(1);
  };

  const chooseRole = (role) => {
    setSelectedRole(role);
    setTimeout(() => setStep(2), 150);
  };

  const handleChange = (k, v) =>
    setForm((p) => ({
      ...p,
      [k]: v,
    }));

  //  NEXT STEP VALIDATION

  const handleNext = () => {
    if (step === 2) {
      if (
        selectedRole === "player" &&
        (!form.fullName || !form.position || !form.level)
      ) {
        alert("Fill all required player fields");
        return;
      }
      if (selectedRole === "coach" && (!form.fullName || !form.title)) {
        alert("Fill all required coach fields");
        return;
      }
      if (selectedRole === "academy" && (!form.academyName || !form.location)) {
        alert("Academy Name & Location required");
        return;
      }
      if (selectedRole === "fan" && (!form.fullName || !form.favTeam)) {
        alert("Favorite team required");
        return;
      }
      if (selectedRole === "pro" && (!form.fullName || !form.title)) {
        alert("Fill all required professional fields");
        return;
      }
      setStep(3);
    }
  };

  const handleBack = () => {
    setStep(step === 3 ? 2 : 1);
  };

  //  AVATAR UPLOAD

  const handleAvatarSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setAvatarFile(file);
    setUserImg(URL.createObjectURL(file));
  };

  const uploadAvatar = async () => {
    if (!avatarFile) return null;

    const fd = new FormData();
    fd.append("file", avatarFile);

    const res = await axios.post(`${BASE_URL}/upload/avatar`, fd);
    return res.data.url;
  };

  //   SAVE PROFILE

  const saveProfileToBackend = async () => {
    try {
      let avatarUrl = null;
      if (avatarFile) avatarUrl = await uploadAvatar();

      const payload = {
        appRole: selectedRole,
        avatarImage: avatarUrl,
        ...form,
      };

      await axios.post(`${BASE_URL}/user/complete-profile`, payload, {
        headers: authHeader,
      });

      await loadProfile(); // refresh UI
      setModalOpen(false);
    } catch (err) {
      console.log("Profile save failed", err);
    }
  };

  const handleGetStarted = async () => {
    await saveProfileToBackend();
    navigate("/home");
  };

  // Role list
  const roles = [
    {
      id: "player",
      title: "Player",
      icon: "fa-user",
      desc: "Track performance & stats",
    },
    {
      id: "coach",
      title: "Coach",
      icon: "fa-bullseye",
      desc: "Train players & manage sessions",
    },
    {
      id: "academy",
      title: "Academy/Team",
      icon: "fa-trophy",
      desc: "Recruit players and manage team",
    },
    {
      id: "fan",
      title: "Fan",
      icon: "fa-heart",
      desc: "Follow cricket and support teams",
    },
    {
      id: "pro",
      title: "Professional",
      icon: "fa-star",
      desc: "Analyst, scout or journalist",
    },
  ];

  return (
    <>
      <Navbar />

      {/* PROFILE HEADER */}
      <div
        className="profile-wrapper container-fluid mt-4"
        style={{ paddingLeft: "80px", paddingRight: "80px" }}
      >
        <div className="profile-top-card py-3">
          <div className="row w-100">
            {/* LEFT — AVATAR */}
            <div className="col-3 avatar-col position-relative">
              {!userImg ? (
                <>
                  <div className="avatar-circle-large">
                    {form.fullName
                      ? form.fullName.charAt(0).toUpperCase()
                      : "U"}
                  </div>

                  <label
                    className="avatar-edit-btn center-bottom"
                    title="Upload avatar"
                  >
                    <i className="fa-solid fa-camera"></i>
                    <input
                      type="file"
                      onChange={handleAvatarSelect}
                      style={{ display: "none" }}
                    />
                  </label>
                </>
              ) : (
                <>
                  <img src={userImg} alt="Profile" className="profile-avatar" />

                  <label
                    className="avatar-edit-btn top-right"
                    title="Change avatar"
                  >
                    <i className="fa-solid fa-pen"></i>
                    <input
                      type="file"
                      onChange={handleAvatarSelect}
                      style={{ display: "none" }}
                    />
                  </label>
                </>
              )}
            </div>

            {/* MIDDLE */}
            <div className="col-6 text-start">
              <h2 className="profile-fullname">
                {form.fullName || "User Name"}
              </h2>

              <div className="profile-info-row">
                <div className="info-item">
                  <i className="fa-solid fa-location-dot"></i>{" "}
                  {form.location || "—"}
                </div>
                <div className="info-item">
                  <i className="fa-regular fa-envelope"></i>{" "}
                  {/* show email if you want */} user@playerwalk.com
                </div>
                <div className="info-item">
                  <i className="fa-solid fa-shield-halved"></i> IN India
                </div>
              </div>

              <div className="profile-badges-row">
                {selectedRole ? (
                  <span className="pill pill-blue">
                    <i className="fa-solid fa-user"></i> {selectedRole}
                  </span>
                ) : (
                  <span className="pill pill-blue">
                    <i className="fa-solid fa-user"></i> Player
                  </span>
                )}
                <span className="pill pill-red">
                  <i className="fa-solid fa-fire"></i> National
                </span>
                <span className="pill pill-gold">
                  <i className="fa-solid fa-flag"></i> India
                </span>
              </div>
            </div>

            {/* RIGHT — EDIT BUTTON */}
            <div className="col-3 position-relative right-col">
              <button
                className="btn btn-sm edit-btn edit-btn-fixed"
                onClick={openModal}
              >
                <i className="fa-solid fa-pen"></i> Edit Profile
              </button>
            </div>
          </div>
        </div>

        {/* TABS */}
        <div className="profile-tabs">
          {["overview", "stats", "achievements", "gallery"].map((t) => (
            <div
              key={t}
              className={`tab ${activeTab === t ? "active" : ""}`}
              onClick={() => setActiveTab(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </div>
          ))}
        </div>

        {/* TAB CONTENT */}
        <div className="profile-content">
          {activeTab === "overview" && (
            <div className="content-card">
              <i className="fa-solid fa-bullseye content-icon"></i>
              <div className="content-title">Playing Style</div>
              <div className="content-sub">{form.bio || "—"}</div>
            </div>
          )}

          {activeTab === "stats" && (
            <div className="content-card">
              <i className="fa-solid fa-chart-line content-icon"></i>
              <div className="content-title">Statistics</div>
              <div className="content-sub">No data yet</div>
            </div>
          )}

          {activeTab === "achievements" && (
            <div className="content-card">
              <i className="fa-solid fa-trophy content-icon"></i>
              <div className="content-title">Achievements</div>
              <div className="content-sub">No achievements yet</div>
            </div>
          )}

          {activeTab === "gallery" && (
            <div className="content-card">
              <i className="fa-solid fa-image content-icon"></i>
              <div className="content-title">Gallery</div>
              <div className="content-sub">No images uploaded</div>
            </div>
          )}
        </div>
      </div>
      {/* ================= MODAL ================= */}
      {modalOpen && (
        <div className="pw-modal-overlay" onClick={closeModal}>
          <div className="pw-modal" onClick={(e) => e.stopPropagation()}>
            {/* HEADER */}
            <div className="pw-modal-header">
              <div className="modal-step">Step {step} of 3</div>
              <button className="modal-close" onClick={closeModal}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            {/* BODY */}
            <div className="pw-modal-body">
              {/* ------------------------------------------------------------ */}
              {/* STEP 1 — SELECT ROLE */}
              {/* ------------------------------------------------------------ */}
              {step === 1 && (
                <div className="step-1">
                  <div className="welcome">
                    <img
                      src={logo}
                      alt="logo"
                      width={100}
                      style={{ borderRadius: "20px" }}
                    />
                    <div>
                      <h3 className="px-3" style={{ color: "#fc6f36" }}>
                        Welcome to PlayerWalk
                      </h3>
                      <p className="small-muted text-center">
                        Choose your cricket role
                      </p>
                    </div>
                  </div>

                  <div className="roles-grid">
                    {roles.map((r) => (
                      <div
                        key={r.id}
                        className="role-card"
                        onClick={() => chooseRole(r.id)}
                      >
                        <div className="role-icon">
                          <i className={`fa ${r.icon}`}></i>
                        </div>
                        <div className="role-title">{r.title}</div>
                        <div className="role-desc">{r.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ------------------------------------------------------------ */}
              {/* STEP 2 — ROLE SPECIFIC FORM */}
              {/* ------------------------------------------------------------ */}
              {step === 2 && (
                <div className="step-2">
                  <h3>Tell us about yourself</h3>
                  <p className="small-muted">
                    Fill your cricket profile details
                  </p>

                  <div className="form-card">
                    {/* Shared fields */}
                    {selectedRole !== "academy" && (
                      <>
                        <label>Full Name *</label>
                        <input
                          value={form.fullName}
                          onChange={(e) =>
                            handleChange("fullName", e.target.value)
                          }
                          placeholder="Full name"
                        />
                      </>
                    )}

                    <label>Location *</label>
                    <input
                      value={form.location}
                      onChange={(e) => handleChange("location", e.target.value)}
                      placeholder="City, State"
                    />

                    {/* -------------------- PLAYER -------------------- */}
                    {selectedRole === "player" && (
                      <>
                        {/* Position */}
                        <label>Position *</label>
                        <div
                          className="select-box"
                          onClick={() =>
                            setSelectOpen(selectOpen === "pos" ? null : "pos")
                          }
                        >
                          {form.position || "Select your position"}
                          <i className="fa-solid fa-chevron-down"></i>
                        </div>

                        {selectOpen === "pos" && (
                          <div className="select-list">
                            {[
                              "Batsman",
                              "Bowler",
                              "All-rounder",
                              "Wicket-keeper",
                            ].map((x) => (
                              <div
                                key={x}
                                className="select-item"
                                onClick={() => {
                                  handleChange("position", x);
                                  setSelectOpen(null);
                                }}
                              >
                                {x}
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Level */}
                        <label>Level *</label>
                        <div
                          className="select-box"
                          onClick={() =>
                            setSelectOpen(
                              selectOpen === "level" ? null : "level"
                            )
                          }
                        >
                          {form.level || "Select your level"}
                          <i className="fa-solid fa-chevron-down"></i>
                        </div>

                        {selectOpen === "level" && (
                          <div className="select-list">
                            {["School", "Club", "State", "National"].map(
                              (x) => (
                                <div
                                  key={x}
                                  className="select-item"
                                  onClick={() => {
                                    handleChange("level", x);
                                    setSelectOpen(null);
                                  }}
                                >
                                  {x}
                                </div>
                              )
                            )}
                          </div>
                        )}

                        <label>Bio</label>
                        <textarea
                          value={form.bio}
                          onChange={(e) => handleChange("bio", e.target.value)}
                        ></textarea>
                      </>
                    )}

                    {/* -------------------- COACH -------------------- */}
                    {selectedRole === "coach" && (
                      <>
                        <label>Professional Title *</label>
                        <input
                          value={form.title}
                          onChange={(e) =>
                            handleChange("title", e.target.value)
                          }
                          placeholder="Coach, Analyst etc."
                        />

                        <label>Organization</label>
                        <input
                          value={form.org}
                          onChange={(e) => handleChange("org", e.target.value)}
                        />

                        <label>Experience (Years)</label>
                        <input
                          type="number"
                          value={form.experience}
                          onChange={(e) =>
                            handleChange("experience", e.target.value)
                          }
                        />
                      </>
                    )}

                    {/* -------------------- ACADEMY -------------------- */}
                    {selectedRole === "academy" && (
                      <>
                        <label>Academy Name *</label>
                        <input
                          value={form.academyName}
                          onChange={(e) =>
                            handleChange("academyName", e.target.value)
                          }
                        />

                        <label>Category</label>
                        <input
                          value={form.academyCategory}
                          onChange={(e) =>
                            handleChange("academyCategory", e.target.value)
                          }
                        />

                        <label>Founded</label>
                        <input
                          type="number"
                          value={form.founded}
                          onChange={(e) =>
                            handleChange("founded", e.target.value)
                          }
                        />
                      </>
                    )}

                    {/* -------------------- FAN -------------------- */}
                    {selectedRole === "fan" && (
                      <>
                        <label>Favourite Team *</label>
                        <input
                          value={form.favTeam}
                          onChange={(e) =>
                            handleChange("favTeam", e.target.value)
                          }
                          placeholder="India, CSK..."
                        />

                        <label>Bio</label>
                        <textarea
                          value={form.bio}
                          onChange={(e) => handleChange("bio", e.target.value)}
                        ></textarea>
                      </>
                    )}

                    {/* -------------------- PROFESSIONAL -------------------- */}
                    {selectedRole === "pro" && (
                      <>
                        <label>Professional Title *</label>
                        <input
                          value={form.title}
                          onChange={(e) =>
                            handleChange("title", e.target.value)
                          }
                        />

                        <label>Organization</label>
                        <input
                          value={form.org}
                          onChange={(e) => handleChange("org", e.target.value)}
                        />

                        <label>Experience (Years)</label>
                        <input
                          type="number"
                          value={form.experience}
                          onChange={(e) =>
                            handleChange("experience", e.target.value)
                          }
                        />
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* ------------------------------------------------------------ */}
              {/* STEP 3 — SUCCESS SCREEN */}
              {/* ------------------------------------------------------------ */}
              {step === 3 && (
                <div className="step-3 text-center">
                  <h3>Profile Setup Complete!</h3>
                  <p className="small-muted">You're all set and ready to go.</p>
                </div>
              )}
            </div>

            {/* FOOTER BUTTON BAR */}
            <div className="pw-modal-footer">
              {step > 1 && (
                <button className="btn btn-ghost" onClick={handleBack}>
                  Back
                </button>
              )}

              {step < 3 && (
                <button className="btn btn-orange" onClick={handleNext}>
                  Next
                </button>
              )}

              {step === 3 && (
                <button
                  className="btn btn-orange"
                  onClick={saveProfileToBackend}
                >
                  Finish
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      {/* FOOTER VISIBILITY HANDLER */}
      <div className={showFooter ? "footer-visible" : "footer-hidden"}>
        <Footer />
      </div>
    </>
  );
}
