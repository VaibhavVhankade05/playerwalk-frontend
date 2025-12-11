import React, { useEffect, useState } from "react";
import axios from "axios";
import "../styles/goal.css";
import BASE_URL from "../config";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

// Create axios instance with base URL
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${localStorage.getItem("token") || ""}`,
  },
});

export default function Goal() {
  // State management for various UI components
  const [showModal, setShowModal] = useState(false);
  const [openCategory, setOpenCategory] = useState(false);
  const [showFooter, setShowFooter] = useState(true);
  const [openUnit, setOpenUnit] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [activeTab, setActiveTab] = useState("active");
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [rewardOpen, setRewardOpen] = useState(false);
  const [rewardType, setRewardType] = useState("Select Reward");
  const [badgeTab, setBadgeTab] = useState("all");
  const [showChallengeModal, setShowChallengeModal] = useState(false);
  const [loading, setLoading] = useState({
    goals: true,
    streak: true,
    powerups: true,
    badges: true,
    challenges: true,
  });

  const [challengeForm, setChallengeForm] = useState({
    title: "",
    description: "",
    category: "",
    difficulty: "",
    image: null,
  });

  // For custom dropdowns
  const [dropdownOpen, setDropdownOpen] = useState({
    category: false,
    difficulty: false,
  });

  // Form data state for goal creation
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    unit: "",
    targetValue: "",
    deadline: "",
    image: null,
  });

  // Data states from APIs
  const [goals, setGoals] = useState([]);
  const [streakData, setStreakData] = useState({
    currentStreak: 0,
    totalStreak: 0,
    nextMilestone: 30,
    premiumBadge: false,
  });
  const [stats, setStats] = useState({
    totalStreak: "11 days",
    completed: "0/3",
    activeGoals: 0,
  });
  const [powerups, setPowerups] = useState([]);
  const [userPowerups, setUserPowerups] = useState([]);
  const [badges, setBadges] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [socialChallenges, setSocialChallenges] = useState({
    active: [],
    completed: [],
    suggested: [],
  });
  const [userCoins, setUserCoins] = useState(450);

  // Modal control functions
  const openModal = () => setShowModal(true);

  const closeModal = () => {
    setShowModal(false);
    setOpenCategory(false);
    setOpenUnit(false);
    // Reset form data
    setFormData({
      title: "",
      description: "",
      category: "",
      unit: "",
      targetValue: "",
      deadline: "",
      image: null,
    });
  };

  // Handle input changes in form
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle file input for goal image
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({
        ...prev,
        image: file,
      }));
    }
  };

  // Handle dropdown selections
  const handleSelect = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "category") setOpenCategory(false);
    if (name === "unit") setOpenUnit(false);
  };

  // Form submission handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formDataToSend = new FormData();
      formDataToSend.append("title", formData.title);
      formDataToSend.append("description", formData.description);
      formDataToSend.append("category", formData.category);
      formDataToSend.append("targetValue", formData.targetValue);
      formDataToSend.append("deadline", formData.deadline);
      if (formData.image) {
        formDataToSend.append("image", formData.image);
      }

      const response = await api.post("/goals/create", formDataToSend, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      console.log("Goal created:", response.data);
      alert("Goal created successfully!");
      closeModal();
      fetchGoals(); // Refresh goals list
    } catch (error) {
      console.error("Error creating goal:", error);
      // alert("Failed to create goal. Please try again.");
    }
  };

  // Form validation
  const isFormValid = () => {
    return (
      formData.title.trim() &&
      formData.description.trim() &&
      formData.category &&
      formData.targetValue &&
      formData.deadline
    );
  };

  // Scroll effect for footer visibility
  useEffect(() => {
    const handleScroll = () => {
      const current = window.scrollY;
      if (current > lastScrollY && current > 100) setShowFooter(false);
      else setShowFooter(true);
      setLastScrollY(current);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  // API Functions
  const fetchGoals = async () => {
    try {
      setLoading((prev) => ({ ...prev, goals: true }));
      const response = await api.get("/goals");
      setGoals(response.data);
      
      // Update stats
      const active = response.data.filter(g => !g.completed).length;
      const completed = response.data.filter(g => g.completed).length;
      setStats(prev => ({
        ...prev,
        activeGoals: active,
        completed: `${completed}/${response.data.length}`
      }));
    } catch (error) {
      console.error("Error fetching goals:", error);
      // Fallback to dummy data
      setGoals([
        {
          id: 1,
          title: "Daily Practice Sessions",
          category: "batting",
          current: 12,
          target: 30,
          deadline: "12/31/2025",
          badgeColor: "blue",
          completed: false,
        },
        {
          id: 2,
          title: "Bowling Accuracy",
          category: "bowling",
          current: 6,
          target: 10,
          deadline: "-",
          badgeColor: "red",
          completed: false,
        },
        {
          id: 3,
          title: "Fitness Goals",
          category: "fitness",
          current: 25,
          target: 60,
          deadline: "11/30/2025",
          badgeColor: "orange",
          completed: false,
        },
        {
          id: 4,
          title: "Fielding Drills",
          category: "fielding",
          current: 10,
          target: 50,
          deadline: "10/20/2025",
          badgeColor: "warning",
          completed: false,
        },
      ]);
    } finally {
      setLoading((prev) => ({ ...prev, goals: false }));
    }
  };

  const fetchStreak = async () => {
    try {
      setLoading((prev) => ({ ...prev, streak: true }));
      const response = await api.get("/streak");
      setStreakData({
        currentStreak: response.data.currentStreak || 15,
        totalStreak: response.data.totalStreak || 11,
        nextMilestone: 30,
        premiumBadge: response.data.premiumBadge || false,
      });
    } catch (error) {
      console.error("Error fetching streak:", error);
    } finally {
      setLoading((prev) => ({ ...prev, streak: false }));
    }
  };

  const fetchPowerups = async () => {
    try {
      setLoading((prev) => ({ ...prev, powerups: true }));
      const [shopResponse, inventoryResponse, coinsResponse] = await Promise.all([
        api.get("/powerups/shop"),
        api.get("/powerups/inventory"),
        api.get("/powerups/coins")
      ]);
      
      setPowerups(shopResponse.data);
      setUserPowerups(inventoryResponse.data);
      setUserCoins(coinsResponse.data || 450);
    } catch (error) {
      console.error("Error fetching powerups:", error);
      // Fallback dummy data
      setPowerups([
        { id: 1, name: "Streak Freeze", price: 100, description: "Protect your streak for 1 day" },
        { id: 2, name: "2x XP Boost", price: 150, description: "Earn double XP for 24 hours" },
        { id: 3, name: "Lucky Spin", price: 50, description: "Spin the wheel for random rewards" },
        { id: 4, name: "Streak Recovery", price: 200, description: "Recover your broken streak" },
      ]);
    } finally {
      setLoading((prev) => ({ ...prev, powerups: false }));
    }
  };

  const fetchBadges = async () => {
    try {
      setLoading((prev) => ({ ...prev, badges: true }));
      const response = await api.get("/badges/all");
      setBadges(response.data);
    } catch (error) {
      console.error("Error fetching badges:", error);
      // Fallback dummy data
      setBadges([
        { id: 1, unlocked: true, type: "legendary", name: "Legendary Badge" },
        { id: 2, unlocked: false, type: "legendary", name: "Legendary Badge" },
        { id: 3, unlocked: true, type: "epic", name: "Epic Badge" },
        { id: 4, unlocked: false, type: "epic", name: "Epic Badge" },
        { id: 5, unlocked: true, type: "rare", name: "Rare Badge" },
        { id: 6, unlocked: false, type: "rare", name: "Rare Badge" },
        { id: 7, unlocked: false, type: "legendary", name: "Legendary Badge" },
        { id: 8, unlocked: false, type: "epic", name: "Epic Badge" },
        { id: 9, unlocked: false, type: "rare", name: "Rare Badge" },
      ]);
    } finally {
      setLoading((prev) => ({ ...prev, badges: false }));
    }
  };

  const fetchChallenges = async () => {
    try {
      setLoading((prev) => ({ ...prev, challenges: true }));
      const [challengesResponse, socialResponse] = await Promise.all([
        api.get("/challenges"),
        api.get("/social/challenges/all")
      ]);

      // Separate social challenges by status
      const activeChallenges = socialResponse.data.filter(c => !c.completed);
      const completedChallenges = socialResponse.data.filter(c => c.completed);
      
      setChallenges(challengesResponse.data);
      setSocialChallenges({
        active: activeChallenges,
        completed: completedChallenges,
        suggested: [], // You might need a separate endpoint for suggested
      });
    } catch (error) {
      console.error("Error fetching challenges:", error);
    } finally {
      setLoading((prev) => ({ ...prev, challenges: false }));
    }
  };

  // Function to increase goal progress
  const increaseProgress = async (id, value) => {
    try {
      const response = await api.post(`/goals/${id}/progress?add=${value}`);
      // Update local state
      setGoals((prev) =>
        prev.map((goal) =>
          goal.id === id
            ? {
                ...goal,
                current: goal.current + value >= goal.target ? goal.target : goal.current + value,
              }
            : goal
        )
      );
    } catch (error) {
      console.error("Error updating progress:", error);
      // Fallback to local update
      setGoals((prev) =>
        prev.map((goal) =>
          goal.id === id
            ? {
                ...goal,
                current:
                  goal.current + value >= goal.target
                    ? goal.target
                    : goal.current + value,
              }
            : goal
        )
      );
    }
  };

  // Check in for streak
  const handleCheckIn = async () => {
    try {
      const response = await api.post("/streak/check-in");
      setStreakData((prev) => ({
        ...prev,
        currentStreak: response.data.currentStreak,
        totalStreak: response.data.totalStreak,
      }));
      // alert("Checked in successfully!");
    } catch (error) {
      console.error("Error checking in:", error);
      // alert("Failed to check in. Please try again.");
    }
  };

  // Buy powerup
  const handleBuyPowerup = async (powerupId, qty = 1) => {
    try {
      const response = await api.post(`/powerups/buy/${powerupId}?qty=${qty}`);
      // Refresh powerups and coins
      await fetchPowerups();
      // alert("Powerup purchased successfully!");
    } catch (error) {
      console.error("Error buying powerup:", error);
      // alert("Failed to buy powerup. Check your coins!");
    }
  };

  // Use powerup
  const handleUsePowerup = async (typeId) => {
    try {
      const response = await api.post(`/powerups/use/${typeId}`);
      // Refresh inventory
      await fetchPowerups();
      // alert("Powerup used successfully!");
    } catch (error) {
      console.error("Error using powerup:", error);
      // alert("Failed to use powerup.");
    }
  };

  // Join social challenge
  const handleJoinChallenge = async (challengeId) => {
    try {
      const response = await api.post(`/social/challenges/${challengeId}/join`);
      // Refresh challenges
      await fetchChallenges();
      // alert("Joined challenge successfully!");
    } catch (error) {
      console.error("Error joining challenge:", error);
      // alert("Failed to join challenge.");
    }
  };

  // Update social challenge progress
  const updateChallengeProgress = async (challengeId, progress) => {
    try {
      const response = await api.post(`/social/challenges/${challengeId}/progress?progress=${progress}`);
      // Refresh challenges
      await fetchChallenges();
    } catch (error) {
      console.error("Error updating challenge progress:", error);
    }
  };

  // Create social challenge
  const handleCreateSocialChallenge = async () => {
    try {
      const formData = new FormData();
      formData.append("title", challengeForm.title);
      formData.append("description", challengeForm.description);
      formData.append("category", challengeForm.category);
      formData.append("difficulty", challengeForm.difficulty);
      if (challengeForm.image) {
        formData.append("image", challengeForm.image);
      }

      const response = await api.post("/social/challenges/create", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      console.log("Challenge created:", response.data);
      // alert("Challenge created successfully!");
      setShowChallengeModal(false);
      setChallengeForm({
        title: "",
        description: "",
        category: "",
        difficulty: "",
        image: null,
      });
      fetchChallenges(); // Refresh challenges
    } catch (error) {
      console.error("Error creating challenge:", error);
      // alert("Failed to create challenge. Please try again.");
    }
  };

  // Mark goal as complete
  const completeGoal = async (id) => {
    try {
      const response = await api.post(`/goals/${id}/complete`);
      // Update local state
      setGoals((prev) =>
        prev.map((goal) =>
          goal.id === id ? { ...goal, completed: true, current: goal.target } : goal
        )
      );
      // alert("Goal marked as complete!");
    } catch (error) {
      console.error("Error completing goal:", error);
      // Fallback to local update
      setGoals((prev) =>
        prev.map((goal) =>
          goal.id === id ? { ...goal, completed: true, current: goal.target } : goal
        )
      );
    }
  };

  // Fetch all data on component mount
  useEffect(() => {
    const fetchAllData = async () => {
      await Promise.all([
        fetchGoals(),
        fetchStreak(),
        fetchPowerups(),
        fetchBadges(),
        fetchChallenges(),
      ]);
    };

    fetchAllData();
  }, []);

  // Calculate progress percentage
  const calculateProgress = (current, target) => {
    return (current / target) * 100;
  };

  // Filter badges based on selected tab
  const filteredBadges = 
    badgeTab === "all"
      ? badges
      : badgeTab === "unlocked"
      ? badges.filter((b) => b.unlocked)
      : badges.filter((b) => !b.unlocked);

  // Get powerup count from inventory
  const getPowerupCount = (powerupId) => {
    const powerup = userPowerups.find(p => p.powerupType?.id === powerupId);
    return powerup ? powerup.quantity : 0;
  };

  return (
    // Main page container
    <div className="goal-page">
      {/* Navigation component */}
      <Navbar />

      {/* Main content area */}
      <div className="pb-5 px-5">
        {/* Page header section */}
        <div className="container-fluid px-5 py-4">
          {/* Header with title and add button */}
          <div className="d-flex justify-content-between align-items-center">
            {/* Title section */}
            <div>
              <h5 style={{ color: "#fc6f36" }}>My Cricket Goals</h5>
              <p className="sub">Track progress and earn achievement badges</p>
            </div>

            {/* Add goal button */}
            <button className="btn-add me-5" onClick={openModal}>
              <i className="fa-solid fa-plus me-2"></i>Add Goal
            </button>
          </div>
        </div>

        {/* Stats cards section */}
        <div className="container-fluid px-5">
          {/* Top statistics cards */}
          <div className="top-stats px-5">
            {/* Streak stat card */}
            <div className="stat-card orange">
              <div className="stat-icon">
                <i className="fa-solid fa-fire"></i>
              </div>
              <div className="stat-body">
                <div className="stat-label">Total Streak</div>
                <div className="stat-value">{loading.streak ? "..." : streakData.totalStreak} days</div>
              </div>
            </div>

            {/* Completed goals stat card */}
            <div className="stat-card green">
              <div className="stat-icon green">
                <i className="fa-solid fa-check-circle"></i>
              </div>
              <div className="stat-body">
                <div className="stat-label">Completed</div>
                <div className="stat-value">{loading.goals ? "..." : stats.completed}</div>
              </div>
            </div>

            {/* Active goals stat card */}
            <div className="stat-card blue">
              <div className="stat-icon blue">
                <i className="fa-solid fa-bullseye"></i>
              </div>
              <div className="stat-body">
                <div className="stat-label">Active Goals</div>
                <div className="stat-value">{loading.goals ? "..." : stats.activeGoals}</div>
              </div>
            </div>
          </div>

          {/* Goals list section */}
          <div className="row">
            {loading.goals ? (
              <div className="text-center py-5">
                <i className="fa-solid fa-spinner fa-spin"></i> Loading goals...
              </div>
            ) : goals.length === 0 ? (
              <div className="text-center py-5">
                <p>No goals yet. Create your first goal!</p>
              </div>
            ) : (
              goals.map((goal) => {
                const progressPercent = calculateProgress(goal.current, goal.target);
                const isCompleted = goal.completed || goal.current >= goal.target;

                return (
                  // Individual goal card
                  <div className="col-12 col-md-6 mb-3" key={goal.id}>
                    <div className="goal-item">
                      {/* Goal header section */}
                      <div className="goal-item-header">
                        <div>
                          <div className="goal-title">
                            {goal.title}{" "}
                            <span
                              className={`badge ${
                                isCompleted ? "green" : goal.badgeColor || "blue"
                              }`}
                            >
                              {isCompleted ? "Completed" : goal.category}
                            </span>
                          </div>
                          <div className="goal-sub">
                            {goal.description || "No description"}
                          </div>
                        </div>
                        <div className="goal-meta">
                          <div className="mini-badge">{goal.current} {goal.unit || "days"}</div>
                        </div>
                      </div>

                      {/* Progress bar section */}
                      <div className="progress-line">
                        <div className="progress-left">
                          Progress: {goal.current} / {goal.target} {goal.unit || "days"}
                        </div>

                        <div className="progress-bar">
                          <div
                            className="progress"
                            style={{ width: `${progressPercent}%` }}
                          ></div>
                        </div>
                      </div>

                      {/* Goal footer with controls */}
                      <div className="progress-footer">
                        <div className="deadline">Deadline: {goal.deadline || "-"}</div>
                        <div className="days-controls">
                          {!isCompleted && (
                            <button
                              className="chip btn"
                              onClick={() => increaseProgress(goal.id, 1)}
                            >
                              +1 {goal.unit || "days"}
                            </button>
                          )}

                          {/* Complete button */}
                          {!isCompleted && (
                            <button
                              className="chip btn"
                              onClick={() => completeGoal(goal.id)}
                              style={{ backgroundColor: "#fc6f36", color: "white" }}
                            >
                              Mark Complete
                            </button>
                          )}
                        </div>
                      </div>

                      {/* View badges link */}
                      <div className="view-badges">
                        View Your Achievement Badges
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Streak section */}
          <div className="row">
            <div className="streak-section">
              <div className="streak-card">
                <div className="streak-icon">
                  <i className="fa-solid fa-fire"></i>
                </div>
                <div className="streak-value">{loading.streak ? "..." : streakData.currentStreak} Days</div>
                <div className="streak-label">Current Streak</div>
                <div className="streak-progress">
                  <div className="streak-info-row">
                    <div className="streak-note">Next Milestone: {streakData.nextMilestone} Days</div>
                    {streakData.premiumBadge && <span className="badge purple">Premium Badge</span>}
                  </div>

                  <div className="progress-mini">
                    <div 
                      className="progress" 
                      style={{ 
                        width: `${(streakData.currentStreak / streakData.nextMilestone) * 100}%` 
                      }}
                    ></div>
                  </div>
                  <button 
                    className="chip btn mt-3"
                    onClick={handleCheckIn}
                    style={{ backgroundColor: "#fc6f36", color: "white" }}
                  >
                    <i className="fa-solid fa-check me-2"></i>Check In Today
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Power-ups shop section */}
          <div className="row">
            <div className="powerups-section">
              {/* Power-ups header */}
              <div className="powerups-header">
                <div className="section-title">
                  <i className="fa-solid fa-wand-magic-sparkles me-2"></i>
                  Power-ups Shop
                </div>

                <div className="coins-display">
                  <i className="fa-solid fa-coins"></i> {userCoins} Coins
                </div>
              </div>

              {/* Power-ups grid */}
              <div className="row g-3">
                {loading.powerups ? (
                  <div className="text-center py-5">
                    <i className="fa-solid fa-spinner fa-spin"></i> Loading powerups...
                  </div>
                ) : powerups.length === 0 ? (
                  <div className="text-center py-5">
                    <p>No powerups available</p>
                  </div>
                ) : (
                  powerups.map((powerup) => (
                    <div className="col-12 col-md-6" key={powerup.id}>
                      <div className="powerup-card">
                        <div className="icon-wrapper blue">
                          <i className="fa-solid fa-shield-halved"></i>
                        </div>

                        <div className="info">
                          <div className="title">{powerup.name}</div>
                          <div className="desc">
                            {powerup.description}
                          </div>

                          <div className="price">
                            <i className="fa-solid fa-coins"></i> {powerup.price}
                          </div>
                        </div>

                        <div className="owned-badge">{getPowerupCount(powerup.id)} owned</div>
                        <i className="fa-solid fa-lock lock-icon"></i>
                        <div className="mt-2">
                          <button 
                            className="chip btn btn-sm me-2"
                            onClick={() => handleBuyPowerup(powerup.id)}
                            disabled={userCoins < powerup.price}
                          >
                            Buy
                          </button>
                          {getPowerupCount(powerup.id) > 0 && (
                            <button 
                              className="chip btn btn-sm"
                              onClick={() => handleUsePowerup(powerup.id)}
                            >
                              Use
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Milestones section - Using static data for now */}
          <div className="row mt-5">
            <div className="milestones-section p-5">
              <div className="section-title">
                <i className="fa-solid fa-trophy me-2"></i> Streak Milestones
              </div>

              {/* Milestones list */}
              <div className="milestone-list">
                {/* 7 Days milestone */}
                <div className="milestone-card done">
                  <div className="left">
                    <div className="milestone-icon done">
                      <i className="fa-solid fa-check"></i>
                    </div>

                    <div>
                      <div className="milestone-title">7 Days</div>
                      <div className="milestone-reward">1 Streak Freeze</div>
                    </div>
                  </div>

                  <span className="status-badge green">Claimed</span>
                </div>

                {/* 15 Days milestone */}
                <div className="milestone-card done">
                  <div className="left">
                    <div className="milestone-icon done">
                      <i className="fa-solid fa-check"></i>
                    </div>

                    <div>
                      <div className="milestone-title">15 Days</div>
                      <div className="milestone-reward">2x XP Boost</div>
                    </div>
                  </div>

                  <span className="status-badge green">Claimed</span>
                </div>

                {/* 30 Days milestone */}
                <div className="milestone-card">
                  <div className="left">
                    <div className="milestone-icon">
                      <i className="fa-solid fa-bullseye"></i>
                    </div>

                    <div>
                      <div className="milestone-title">30 Days</div>
                      <div className="milestone-reward">Premium Badge</div>
                    </div>
                  </div>

                  <span className="status-badge gray">{30 - streakData.currentStreak} days</span>
                </div>

                {/* 60 Days milestone */}
                <div className="milestone-card">
                  <div className="left">
                    <div className="milestone-icon">
                      <i className="fa-solid fa-bullseye"></i>
                    </div>

                    <div>
                      <div className="milestone-title">60 Days</div>
                      <div className="milestone-reward">3 Lucky Spins</div>
                    </div>
                  </div>

                  <span className="status-badge gray">{60 - streakData.currentStreak} days</span>
                </div>

                {/* 100 Days milestone */}
                <div className="milestone-card">
                  <div className="left">
                    <div className="milestone-icon">
                      <i className="fa-solid fa-bullseye"></i>
                    </div>

                    <div>
                      <div className="milestone-title">100 Days</div>
                      <div className="milestone-reward">Legendary Badge</div>
                    </div>
                  </div>

                  <span className="status-badge gray">{100 - streakData.currentStreak} days</span>
                </div>
              </div>
            </div>
          </div>

          {/* Pro tip section */}
          <div className="row">
            <div className="pro-tip">
              <div className="tip-left">
                <div className="tip-icon">
                  <i className="fa-solid fa-shield"></i>
                </div>

                <div className="tip-text">
                  <div className="tip-title">Pro Tip</div>
                  <div className="tip-desc">
                    Use a Streak Freeze before going on vacation or during busy
                    days to protect your progress!
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Social challenges section */}
          <div className="row mt-2">
            <div className="social-challenges p-4">
              {/* Challenges header */}
              <div className="sc-header">
                <div>
                  <div className="sc-title">Social Challenges</div>
                  <div className="sc-sub">Compete & Collaborate</div>
                </div>

                <button
                  className="sc-new-btn"
                  onClick={() => setShowChallengeModal(true)}
                >
                  <i className="fa-solid fa-plus"></i> New Challenge
                </button>
              </div>

              {showChallengeModal && (
                <div
                  className="challenge-modal-overlay"
                  onClick={() => setShowChallengeModal(false)}
                >
                  <div
                    className="challenge-modal"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Header */}
                    <div className="ch-modal-header">
                      <h4>Create New Challenge</h4>
                      <button
                        className="ch-close"
                        onClick={() => setShowChallengeModal(false)}
                      >
                        <i className="fa-solid fa-xmark"></i>
                      </button>
                    </div>

                    {/* Body */}
                    <div className="ch-modal-body">
                      {/* TITLE */}
                      <div className="ch-field">
                        <label>Challenge Title *</label>
                        <input
                          type="text"
                          value={challengeForm.title}
                          onChange={(e) =>
                            setChallengeForm({
                              ...challengeForm,
                              title: e.target.value,
                            })
                          }
                          placeholder="Enter challenge title"
                        />
                      </div>

                      {/* DESCRIPTION */}
                      <div className="ch-field">
                        <label>Description *</label>
                        <textarea
                          value={challengeForm.description}
                          onChange={(e) =>
                            setChallengeForm({
                              ...challengeForm,
                              description: e.target.value,
                            })
                          }
                          placeholder="Write challenge description"
                        ></textarea>
                      </div>

                      {/* CATEGORY — Custom Dropdown */}
                      <div className="ch-field">
                        <label>Category *</label>

                        <div
                          className="custom-select"
                          onClick={() =>
                            setDropdownOpen({
                              ...dropdownOpen,
                              category: !dropdownOpen.category,
                            })
                          }
                        >
                          {challengeForm.category || "Select Category"}
                          <i className="fa-solid fa-chevron-down"></i>
                        </div>

                        {dropdownOpen.category && (
                          <div className="custom-select-list">
                            {[
                              "Fitness",
                              "Skill",
                              "Endurance",
                              "Daily Task",
                            ].map((cat) => (
                              <div
                                key={cat}
                                className="custom-select-item"
                                onClick={() => {
                                  setChallengeForm({
                                    ...challengeForm,
                                    category: cat,
                                  });
                                  setDropdownOpen({
                                    ...dropdownOpen,
                                    category: false,
                                  });
                                }}
                              >
                                {cat}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* DIFFICULTY — Custom Dropdown */}
                      <div className="ch-field">
                        <label>Difficulty *</label>

                        <div
                          className="custom-select"
                          onClick={() =>
                            setDropdownOpen({
                              ...dropdownOpen,
                              difficulty: !dropdownOpen.difficulty,
                            })
                          }
                        >
                          {challengeForm.difficulty || "Choose Difficulty"}
                          <i className="fa-solid fa-chevron-down"></i>
                        </div>

                        {dropdownOpen.difficulty && (
                          <div className="custom-select-list">
                            {["Easy", "Moderate", "Hard"].map((lvl) => (
                              <div
                                key={lvl}
                                className="custom-select-item"
                                onClick={() => {
                                  setChallengeForm({
                                    ...challengeForm,
                                    difficulty: lvl,
                                  });
                                  setDropdownOpen({
                                    ...dropdownOpen,
                                    difficulty: false,
                                  });
                                }}
                              >
                                {lvl}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* CUSTOM FILE UPLOAD */}
                      <div className="ch-field">
                        <label>Challenge Cover Image</label>

                        <div className="file-upload-box">
                          <input
                            type="file"
                            id="challengeImage"
                            accept="image/*"
                            onChange={(e) =>
                              setChallengeForm({
                                ...challengeForm,
                                image: e.target.files[0],
                              })
                            }
                          />

                          <label
                            htmlFor="challengeImage"
                            className="custom-file-btn"
                          >
                            <i className="fa-solid fa-upload"></i> Choose File
                          </label>

                          {challengeForm.image && (
                            <p className="file-name">
                              {challengeForm.image.name}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* FOOTER */}
                    <div className="ch-modal-footer">
                      <button
                        className="btn-ghost"
                        onClick={() => setShowChallengeModal(false)}
                      >
                        Cancel
                      </button>

                      <button
                        className="btn-primary"
                        onClick={handleCreateSocialChallenge}
                      >
                        Create Challenge
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Challenges tabs */}
              <div className="sc-tabs">
                <div
                  className={`tab ${activeTab === "active" ? "active" : ""}`}
                  onClick={() => setActiveTab("active")}
                >
                  Active ({socialChallenges.active.length})
                </div>

                <div
                  className={`tab ${activeTab === "completed" ? "active" : ""}`}
                  onClick={() => setActiveTab("completed")}
                >
                  Completed ({socialChallenges.completed.length})
                </div>

                <div
                  className={`tab ${activeTab === "suggested" ? "active" : ""}`}
                  onClick={() => setActiveTab("suggested")}
                >
                  Suggested
                </div>
              </div>

              {/* Active challenges tab content */}
              {loading.challenges ? (
                <div className="text-center py-5">
                  <i className="fa-solid fa-spinner fa-spin"></i> Loading challenges...
                </div>
              ) : (
                <>
                  {activeTab === "active" && (
                    <>
                      {socialChallenges.active.length === 0 ? (
                        <div className="text-center py-5">
                          <p>No active challenges. Create one!</p>
                        </div>
                      ) : (
                        socialChallenges.active.map((challenge) => (
                          <div className="challenge-card" key={challenge.id}>
                            <div className="challenge-header">
                              <div className="challenge-icon orange">
                                <i className="fa-solid fa-fire"></i>
                              </div>

                              <div className="challenge-info">
                                <div className="challenge-name">
                                  {challenge.title}
                                </div>
                                <div className="challenge-sub">
                                  {challenge.description}
                                </div>
                              </div>

                              <div className="challenge-time">⏱ {challenge.duration || "3 days"}</div>
                            </div>

                            <div className="challenge-progress">
                              {/* You would need to fetch participants and their progress */}
                              <div className="player-line">
                                <div className="player-badge">You</div>
                                <div className="player-name">You</div>
                                <div className="bar-wrap">
                                  <div
                                    className="bar-fill"
                                    style={{ width: "78%" }}
                                  ></div>
                                </div>
                                <div className="player-score">45</div>
                              </div>
                            </div>

                            <div className="challenge-footer">
                              <div className="reward">
                                <i className="fa-solid fa-award"></i> {challenge.reward || "Winner Badge + 500 Coins"}
                              </div>
                              <button 
                                className="share-btn"
                                onClick={() => handleJoinChallenge(challenge.id)}
                              >
                                <i className="fa-solid fa-plus"></i> Join
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </>
                  )}

                  {/* Completed challenges tab content */}
                  {activeTab === "completed" && (
                    <>
                      {socialChallenges.completed.length === 0 ? (
                        <div className="text-center py-5">
                          <p>No completed challenges yet.</p>
                        </div>
                      ) : (
                        socialChallenges.completed.map((challenge) => (
                          <div className="challenge-card completed-card" key={challenge.id}>
                            <div className="challenge-header">
                              <div className="challenge-icon green">
                                <i className="fa-solid fa-trophy"></i>
                              </div>

                              <div className="challenge-info">
                                <div className="challenge-name">
                                  {challenge.title}
                                  <span className="status-badge done">Completed</span>
                                </div>
                                <div className="challenge-sub">
                                  {challenge.description}
                                </div>
                              </div>
                            </div>

                            <div className="challenge-footer">
                              <div className="reward green">
                                <i className="fa-solid fa-award"></i> Completed on {challenge.completedDate}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </>
                  )}

                  {/* Suggested challenges tab content */}
                  {activeTab === "suggested" && (
                    <div className="suggested-list">
                      {/* Suggested challenge card */}
                      <div className="suggested-card">
                        <div className="card-top">
                          <div className="title">Weekly Wickets Race</div>
                          <div className="players-count">2 players</div>
                        </div>

                        <div className="subtitle">Most wickets in 7 days</div>

                        <div className="reward-line">
                          <i className="fa-solid fa-coins"></i> 300 Coins
                        </div>

                        <div className="card-bottom">
                          <button 
                            className="start-btn"
                            onClick={() => alert("Starting challenge...")}
                          >
                            <i className="fa-solid fa-bolt"></i> Start Challenge
                          </button>
                        </div>
                      </div>

                      {/* Consistency Challenge */}
                      <div className="suggested-card">
                        <div className="card-top">
                          <div className="title">Consistency Challenge</div>
                          <div className="players-count">1 player</div>
                        </div>

                        <div className="subtitle">Score 20+ runs in 5 matches</div>

                        <div className="reward-line">
                          <i className="fa-solid fa-bolt"></i> Streak Freeze
                        </div>

                        <div className="card-bottom">
                          <button className="start-btn">
                            <i className="fa-solid fa-bolt"></i> Start Challenge
                          </button>
                        </div>
                      </div>

                      {/* Create Custom Challenge card */}
                      <div className="custom-card">
                        <div className="custom-title">
                          <i className="fa-solid fa-fire"></i> Create Custom Challenge
                        </div>
                        <div className="custom-sub">
                          Challenge friends with your own rules and rewards
                        </div>

                        <button
                          className="custom-btn"
                          onClick={() => setShowCustomModal(true)}
                        >
                          Create Custom
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Badge collection section */}
          <div className="row">
            <div className="badge-collection">
              {/* Badge collection header */}
              <div className="bc-header">
                <div>
                  <div className="bc-title">Badge Collection</div>
                  <div className="bc-sub">
                    {badges.filter(b => b.unlocked).length}/{badges.length} unlocked
                  </div>
                </div>
                <div className="bc-progress">
                  <div 
                    className="progress-fill" 
                    style={{ 
                      width: `${(badges.filter(b => b.unlocked).length / badges.length) * 100 || 22}%` 
                    }}
                  ></div>
                </div>
                <div className="bc-percent">
                  {Math.round((badges.filter(b => b.unlocked).length / badges.length) * 100) || 22}% Complete
                </div>
              </div>

              {/* Badge filter tabs */}
              <div className="badge-tabs">
                <div
                  className={`badge-tab ${badgeTab === "all" ? "active" : ""}`}
                  onClick={() => setBadgeTab("all")}
                >
                  All
                </div>

                <div
                  className={`badge-tab ${
                    badgeTab === "unlocked" ? "active" : ""
                  }`}
                  onClick={() => setBadgeTab("unlocked")}
                >
                  Unlocked
                </div>

                <div
                  className={`badge-tab ${
                    badgeTab === "locked" ? "active" : ""
                  }`}
                  onClick={() => setBadgeTab("locked")}
                >
                  Locked
                </div>
              </div>

              {/* Limited time banner */}
              <div className="limited-banner">
                <i className="fa-solid fa-bolt"></i> Limited Time!
                <div className="banner-sub">
                  IPL 2025 badges available for 26 days only. Don't miss out!
                </div>
              </div>

              {/* Badges grid */}
              {loading.badges ? (
                <div className="text-center py-5">
                  <i className="fa-solid fa-spinner fa-spin"></i> Loading badges...
                </div>
              ) : (
                <div className="badges-grid">
                  {filteredBadges.map((badge, index) => {
                    return (
                      <div
                        key={badge.id || index}
                        className={`badge-card ${badge.type} ${
                          badge.unlocked ? "highlight" : "locked-badge"
                        }`}
                      >
                        {/* Badge icon */}
                        <div className="badge-icon">
                          {badge.type === "legendary" && (
                            <i className="fa-solid fa-crown"></i>
                          )}
                          {badge.type === "epic" && (
                            <i className="fa-solid fa-fire"></i>
                          )}
                          {badge.type === "rare" && (
                            <i className="fa-solid fa-star"></i>
                          )}
                          {!badge.type && (
                            <i className="fa-solid fa-award"></i>
                          )}
                        </div>

                        {/* Badge name */}
                        <div className="badge-name">
                          {badge.name || badge.type?.toUpperCase() + " Badge"}
                        </div>

                        {/* Badge tags */}
                        <div className="badge-tags">
                          <span className={badge.type}>{badge.type?.toUpperCase() || "BADGE"}</span>
                          {!badge.unlocked && <span className="limited">Locked</span>}
                        </div>

                        {/* Progress bar */}
                        <div className="badge-bar">
                          <div
                            className="fill"
                            style={{ width: badge.unlocked ? "100%" : "0%" }}
                          ></div>
                        </div>

                        {/* Player stats */}
                        <div className="badge-players">
                          {badge.unlocked ? "Unlocked" : "Locked"}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main goal creation modal - Placed at root level */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <form onSubmit={handleSubmit}>
              {/* Modal header */}
              <div className="modal-header">
                <h2 style={{ color: "#fc6f36" }}>Create New Goal</h2>
                <button
                  type="button"
                  className="close-btn"
                  onClick={closeModal}
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>

              <p className="modal-sub">
                Set a new goal to track your progress and improve your cricket
                skills.
              </p>

              {/* Goal title input */}
              <div className="field-group">
                <label>Goal Title</label>
                <input
                  type="text"
                  name="title"
                  className="input-field"
                  placeholder="e.g., Daily Practice Sessions"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                />
              </div>

              {/* Goal description input */}
              <div className="field-group">
                <label>Description</label>
                <textarea
                  name="description"
                  className="textarea-field"
                  placeholder="Describe the goal in detail"
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                ></textarea>
              </div>

              {/* Category and unit selection */}
              <div className="row-2">
                <div className="field-group">
                  <label>Category</label>
                  <div
                    className="custom-select"
                    onClick={() => setOpenCategory(!openCategory)}
                  >
                    <div className="selected-value">
                      {formData.category
                        ? formData.category.charAt(0).toUpperCase() +
                          formData.category.slice(1)
                        : "Select category"}
                    </div>
                    {openCategory && (
                      <div className="dropdown">
                        {[
                          "batting",
                          "bowling",
                          "fielding",
                          "fitness",
                          "mental",
                          "team",
                        ].map((item) => (
                          <div
                            key={item}
                            className="dropdown-item"
                            onClick={() => handleSelect("category", item)}
                          >
                            {item.charAt(0).toUpperCase() + item.slice(1)}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Unit selection */}
                <div className="field-group">
                  <label>Target Unit</label>
                  <div
                    className="custom-select"
                    onClick={() => setOpenUnit(!openUnit)}
                  >
                    <div className="selected-value">
                      {formData.unit
                        ? formData.unit.charAt(0).toUpperCase() +
                          formData.unit.slice(1)
                        : "Select unit"}
                    </div>

                    {openUnit && (
                      <div className="dropdown">
                        {[
                          "days",
                          "sessions",
                          "runs",
                          "wickets",
                          "catches",
                          "overs",
                          "matches",
                        ].map((item) => (
                          <div
                            key={item}
                            className="dropdown-item"
                            onClick={() => handleSelect("unit", item)}
                          >
                            {item.charAt(0).toUpperCase() + item.slice(1)}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Target value and deadline */}
              <div className="row-2">
                <div className="field-group">
                  <label>Target Value</label>
                  <input
                    type="number"
                    name="targetValue"
                    className="input-field"
                    placeholder="e.g., 30"
                    value={formData.targetValue}
                    onChange={handleInputChange}
                    min="1"
                    required
                  />
                </div>

                <div className="field-group">
                  <label>Deadline</label>
                  <input
                    type="date"
                    name="deadline"
                    className="input-field"
                    value={formData.deadline}
                    onChange={handleInputChange}
                    min={new Date().toISOString().split("T")[0]}
                    required
                  />
                </div>
              </div>

              {/* Image upload */}
              <div className="field-group">
                <label>Goal Image (Optional)</label>
                <input
                  type="file"
                  accept="image/*"
                  className="input-field"
                  onChange={handleFileChange}
                />
              </div>

              {/* Submit button */}
              <button
                type="submit"
                className="create-btn"
                disabled={!isFormValid()}
              >
                {loading.goals ? "Creating..." : "Create Goal"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Custom challenge modal */}
      {showCustomModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowCustomModal(false)}
        >
          <div
            className="custom-modal"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="modal-header">
              <div className="modal-title">
                <i className="fa-solid fa-fire"></i> Create Custom Challenge
              </div>
              <button
                className="modal-close"
                onClick={() => setShowCustomModal(false)}
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            {/* Modal form content */}
            <div className="modal-content">
              <label>Challenge Name</label>
              <input
                type="text"
                placeholder="Enter challenge title"
              />

              <label>Description</label>
              <textarea placeholder="Describe your challenge"></textarea>

              <label>Reward Type</label>

              <div className="custom-dropdown">
                <div
                  className="dropdown-selected"
                  onClick={() => setRewardOpen(!rewardOpen)}
                >
                  {rewardType}
                  <i className="fa-solid fa-chevron-down"></i>
                </div>

                {rewardOpen && (
                  <div className="dropdown-list">
                    <div
                      className="dropdown-item"
                      onClick={() => selectReward("Coins")}
                    >
                      Coins
                    </div>
                    <div
                      className="dropdown-item"
                      onClick={() => selectReward("Streak Freeze")}
                    >
                      Streak Freeze
                    </div>
                    <div
                      className="dropdown-item"
                      onClick={() => selectReward("Premium Badge")}
                    >
                      Premium Badge
                    </div>
                  </div>
                )}
              </div>

              <label>Reward Value</label>
              <input type="number" placeholder="Enter value" />

              <label>Players</label>
              <input
                type="number"
                placeholder="Number of players"
              />
            </div>

            <button className="modal-create-btn">
              <i className="fa-solid fa-check fw-bold"></i> Create Challenge
            </button>
          </div>
        </div>
      )}

      {/* Footer with scroll behavior */}
      <div className={showFooter ? "footer-visible" : "footer-hidden"}>
        <Footer />
      </div>
    </div>
  );
}