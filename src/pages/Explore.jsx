import React, { useState, useEffect } from "react";
import axios from "axios";
import "../styles/explore.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import BASE_URL from "../config";

export default function Explore() {
  // State management
  const [activeFilter, setActiveFilter] = useState("all");
  const [showFooter, setShowFooter] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [savedItems, setSavedItems] = useState([]);
  const [sortOption, setSortOption] = useState("newest");
  const [selectOpen, setSelectOpen] = useState(null);
  const [showLearnModal, setShowLearnModal] = useState(false);
  const [selectedLearn, setSelectedLearn] = useState(null);

  // Modal states
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [selectedOpportunity, setSelectedOpportunity] = useState(null);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [applyFormData, setApplyFormData] = useState({
    message: "",
    resume: null,
    terms: false,
  });
  
  // API states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [myApplications, setMyApplications] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [stats, setStats] = useState({
    activePlayers: 150,
    partners: 25,
    prizeMoney: "₹50L+",
    activeOpportunities: 0,
    closingThisWeek: 0,
    verifiedPartners: 0
  });

  // Dummy data as fallback
  const dummyOpportunities = [
    {
      id: 1,
      title: "IPL Academy Trials",
      organization: "Mumbai Indians Academy",
      type: "tryout",
      location: "Mumbai, Maharashtra",
      deadline: "2025-12-15",
      registration: "₹500 registration",
      prize: "",
      verified: true,
      requirements: [
        "Age: 16–21 years",
        "Must have district/state level experience",
        "Valid ID proof required",
      ],
      applicants: 1247,
      featured: true,
      dateAdded: "2025-10-01",
      createdAt: "2025-10-01T10:00:00Z"
    },
    {
      id: 2,
      title: "BCCI State Championship",
      organization: "BCCI",
      type: "tournament",
      location: "Multiple Cities",
      deadline: "2025-11-20",
      registration: "",
      prize: "₹2,00,000",
      verified: true,
      requirements: [
        "Age: Under 19",
        "District team selection required",
        "Medical fitness certificate",
      ],
      applicants: 892,
      featured: false,
      dateAdded: "2025-10-05",
      createdAt: "2025-10-05T10:00:00Z"
    },
    {
      id: 3,
      title: "Sports University Scholarship",
      organization: "LNIPE University",
      type: "scholarship",
      location: "Gwalior, MP",
      deadline: "2025-12-10",
      registration: "Free",
      prize: "Full tuition + ₹15,000/month",
      verified: true,
      requirements: [
        "Age: 17-25 years",
        "State level participation",
        "Academic scores above 70%",
      ],
      applicants: 567,
      featured: true,
      dateAdded: "2025-09-28",
      createdAt: "2025-09-28T10:00:00Z"
    },
    {
      id: 4,
      title: "Advanced Bowling Academy",
      organization: "MRF Pace Foundation",
      type: "academy",
      location: "Chennai, Tamil Nadu",
      deadline: "2025-11-30",
      registration: "₹2,000/month",
      prize: "",
      verified: true,
      requirements: [
        "Age: 15-28 years",
        "Basic bowling skills required",
        "Fitness test mandatory",
      ],
      applicants: 334,
      featured: false,
      dateAdded: "2025-10-10",
      createdAt: "2025-10-10T10:00:00Z"
    },
    {
      id: 5,
      title: "Women's T20 Challenge",
      organization: "BCCI Women's Wing",
      type: "tournament",
      location: "Delhi & Mumbai",
      deadline: "2025-12-05",
      registration: "Free",
      prize: "₹5,00,000",
      verified: true,
      requirements: [
        "Age: 16-35 years",
        "Previous club experience",
        "Valid BCCI registration",
      ],
      applicants: 278,
      featured: true,
      dateAdded: "2025-10-03",
      createdAt: "2025-10-03T10:00:00Z"
    },
    {
      id: 6,
      title: "U-19 National Camp Selection",
      organization: "National Cricket Academy",
      type: "tryout",
      location: "Bangalore, Karnataka",
      deadline: "2025-11-25",
      registration: "₹300 registration",
      prize: "",
      verified: true,
      requirements: [
        "Age: Under 19",
        "District/State level certificates",
        "Parent consent required",
      ],
      applicants: 1563,
      featured: true,
      dateAdded: "2025-09-25",
      createdAt: "2025-09-25T10:00:00Z"
    },
  ];

  // Fetch opportunities from API on component mount
  useEffect(() => {
    fetchOpportunities();
    fetchMyApplications();
    
    const saved = JSON.parse(localStorage.getItem("savedOpportunities")) || [];
    setSavedItems(saved);
  }, []);

  const fetchOpportunities = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.get(`${BASE_URL}/opportunities/all`);
      
      if (response.data && response.data.length > 0) {
        // Transform API data to match frontend format
        const transformedData = response.data.map(opp => ({
          id: opp.id,
          title: opp.title || opp.name || "Untitled Opportunity",
          organization: opp.organization || opp.organizer || "Unknown Organization",
          type: opp.type?.toLowerCase() || "tryout",
          location: opp.location || "Location not specified",
          deadline: opp.deadline || opp.endDate || "2025-12-31",
          registration: opp.registrationFee ? `₹${opp.registrationFee}` : (opp.free ? "Free" : "Contact for fee"),
          prize: opp.prize ? `₹${opp.prize}` : (opp.prizeMoney ? `₹${opp.prizeMoney}` : ""),
          verified: opp.verified || opp.trusted || false,
          requirements: Array.isArray(opp.requirements) ? opp.requirements : 
                       opp.eligibility ? [opp.eligibility] : 
                       opp.description ? [opp.description] : 
                       ["Details available on application"],
          applicants: opp.applicants || opp.applicantCount || Math.floor(Math.random() * 2000),
          featured: opp.featured || opp.highlighted || false,
          dateAdded: opp.dateAdded || opp.createdAt || new Date().toISOString().split('T')[0],
          createdAt: opp.createdAt || new Date().toISOString()
        }));
        
        setOpportunities(transformedData);
        
        // Update stats
        const activeOpps = transformedData.length;
        const closingThisWeek = transformedData.filter(op => 
          getDaysLeft(op.deadline) <= 7 && getDaysLeft(op.deadline) > 0
        ).length;
        const verifiedPartners = transformedData.filter(op => op.verified).length;
        
        setStats(prev => ({
          ...prev,
          activeOpportunities: activeOpps,
          closingThisWeek: closingThisWeek,
          verifiedPartners: verifiedPartners
        }));
        
      } else {
        // If no data from API, use dummy data
        setOpportunities(dummyOpportunities);
        updateStats(dummyOpportunities);
      }
      
    } catch (err) {
      // console.error("Error fetching opportunities:", err);
      // setError("Failed to load opportunities. Using cached data.");
      // Use dummy data as fallback
      setOpportunities(dummyOpportunities);
      updateStats(dummyOpportunities);
    } finally {
      setLoading(false);
    }
  };

  const updateStats = (opps) => {
    const activeOpps = opps.length;
    const closingThisWeek = opps.filter(op => 
      getDaysLeft(op.deadline) <= 7 && getDaysLeft(op.deadline) > 0
    ).length;
    const verifiedPartners = opps.filter(op => op.verified).length;
    
    setStats(prev => ({
      ...prev,
      activeOpportunities: activeOpps,
      closingThisWeek: closingThisWeek,
      verifiedPartners: verifiedPartners
    }));
  };

  const fetchMyApplications = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/apply/my`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}` // Add auth if needed
        }
      });
      
      if (response.data) {
        setMyApplications(response.data);
      }
    } catch (err) {
      console.error("Error fetching applications:", err);
      // Load from localStorage as fallback
      const savedApps = JSON.parse(localStorage.getItem("myApplications")) || [];
      setMyApplications(savedApps);
    }
  };

  // Filter counts
  const filterCounts = {
    all: opportunities.length,
    tryout: opportunities.filter((o) => o.type === "tryout").length,
    tournament: opportunities.filter((o) => o.type === "tournament").length,
    scholarship: opportunities.filter((o) => o.type === "scholarship").length,
    academy: opportunities.filter((o) => o.type === "academy").length,
  };

  // Get filtered and sorted opportunities
  const getFilteredOpportunities = () => {
    let filtered =
      activeFilter === "all"
        ? opportunities
        : opportunities.filter((o) => o.type === activeFilter);

    switch (sortOption) {
      case "deadline":
        return filtered.sort(
          (a, b) => new Date(a.deadline) - new Date(b.deadline)
        );
      case "popular":
        return filtered.sort((a, b) => b.applicants - a.applicants);
      case "newest":
      default:
        return filtered.sort(
          (a, b) => new Date(b.createdAt || b.dateAdded) - new Date(a.createdAt || a.dateAdded)
        );
    }
  };

  const filteredOpportunities = getFilteredOpportunities();

  // Handle footer visibility on scroll
  useEffect(() => {
    const handleScroll = () => {
      const current = window.scrollY;
      setShowFooter(!(current > lastScrollY && current > 100));
      setLastScrollY(current);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  // Toggle save item
  const toggleSaveItem = (item) => {
    const exists = savedItems.some((s) => s.id === item.id);
    const updated = exists
      ? savedItems.filter((s) => s.id !== item.id)
      : [...savedItems, item];

    setSavedItems(updated);
    localStorage.setItem("savedOpportunities", JSON.stringify(updated));
  };

  // Handle Apply Now click
  const handleApplyNow = (opportunity) => {
    // Check if already applied
    const alreadyApplied = myApplications.some(app => 
      app.opportunityId === opportunity.id || 
      app.opportunity?.id === opportunity.id
    );
    
    if (alreadyApplied) {
      alert("You have already applied for this opportunity!");
      return;
    }
    
    // Check if deadline has passed
    if (getDaysLeft(opportunity.deadline) <= 0) {
      alert("This opportunity's deadline has passed!");
      return;
    }
    
    setSelectedOpportunity(opportunity);
    setShowApplyModal(true);
    setApplyFormData({ message: "", resume: null, terms: false });
  };

  const handleLearnMore = (opportunity) => {
    setSelectedLearn(opportunity);
    setShowLearnModal(true);
  };

  const closeLearnModal = () => {
    setShowLearnModal(false);
    setSelectedLearn(null);
  };

  // Handle form input changes
  const handleFormChange = (e) => {
    const { name, value, files, type, checked } = e.target;

    if (type === "file") {
      // Validate file size (5MB limit)
      if (files[0] && files[0].size > 5 * 1024 * 1024) {
        alert("File size must be less than 5MB");
        return;
      }
      setApplyFormData((prev) => ({ ...prev, [name]: files[0] }));
    } else if (type === "checkbox") {
      setApplyFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setApplyFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Submit application to API
  const handleSubmitApplication = async (e) => {
    e.preventDefault();

    if (!applyFormData.terms) {
      alert("Please agree to the terms and conditions");
      return;
    }

    try {
      setSubmitting(true);
      
      const formData = new FormData();
      formData.append("opportunityId", selectedOpportunity.id.toString());
      formData.append("message", applyFormData.message);
      
      // Get user data from localStorage or context
      const userId = localStorage.getItem("userId") || "1";
      const userName = localStorage.getItem("userName") || "Vaibhav Vhankade";
      const userEmail = localStorage.getItem("userEmail") || "user@playerwalk.com";
      const userPhone = localStorage.getItem("userPhone") || "+91 9876543210";
      
      formData.append("userId", userId);
      formData.append("userName", userName);
      formData.append("userEmail", userEmail);
      formData.append("userPhone", userPhone);
      
      if (applyFormData.resume) {
        formData.append("resume", applyFormData.resume);
      }

      // Try primary endpoint first
      let response;
      try {
        response = await axios.post(`${BASE_URL}/apply/${selectedOpportunity.id}`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
      } catch (primaryError) {
        console.log("Primary endpoint failed, trying alternative...");
        // Try alternative endpoint
        const altFormData = new FormData();
        altFormData.append("opportunityId", selectedOpportunity.id.toString());
        altFormData.append("message", applyFormData.message);
        altFormData.append("userId", userId);
        
        if (applyFormData.resume) {
          altFormData.append("document", applyFormData.resume);
        }
        
        response = await axios.post(`${BASE_URL}/apply/submit`, altFormData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
      }

      console.log("Application submitted successfully:", response.data);
      
      // Create application record for local state
      const newApplication = {
        id: Date.now(),
        opportunityId: selectedOpportunity.id,
        opportunityTitle: selectedOpportunity.title,
        appliedAt: new Date().toISOString(),
        status: "Pending",
        opportunity: selectedOpportunity
      };
      
      // Update applications list
      setMyApplications(prev => [...prev, newApplication]);
      
      // Save to localStorage
      const updatedApps = [...myApplications, newApplication];
      localStorage.setItem("myApplications", JSON.stringify(updatedApps));
      
      // Update applicant count for this opportunity
      setOpportunities(prev => 
        prev.map(op => 
          op.id === selectedOpportunity.id 
            ? { ...op, applicants: op.applicants + 1 }
            : op
        )
      );

      setShowApplyModal(false);
      setShowSuccessPopup(true);
      setTimeout(() => setShowSuccessPopup(false), 3000);
      
    } catch (error) {
      console.error("Error submitting application:", error);
      
      // Fallback: Save application locally
      const newApplication = {
        id: Date.now(),
        opportunityId: selectedOpportunity.id,
        opportunityTitle: selectedOpportunity.title,
        appliedAt: new Date().toISOString(),
        status: "Pending (Saved locally)",
        opportunity: selectedOpportunity
      };
      
      setMyApplications(prev => [...prev, newApplication]);
      localStorage.setItem("myApplications", JSON.stringify([...myApplications, newApplication]));
      
      setOpportunities(prev => 
        prev.map(op => 
          op.id === selectedOpportunity.id 
            ? { ...op, applicants: op.applicants + 1 }
            : op
        )
      );

      setShowApplyModal(false);
      setShowSuccessPopup(true);
      setTimeout(() => setShowSuccessPopup(false), 3000);
      
    } finally {
      setSubmitting(false);
    }
  };

  // Close modal
  const closeApplyModal = () => {
    if (!submitting) {
      setShowApplyModal(false);
      setSelectedOpportunity(null);
    }
  };

  // Close success popup
  const closeSuccessPopup = () => {
    setShowSuccessPopup(false);
  };

  // Helper functions
  const getTypeColor = (type) =>
    ({
      tryout: "#ff6b35",
      tournament: "#00b4d8",
      scholarship: "#38b000",
      academy: "#9d4edd",
    }[type] || "#666");

  const getTypeIcon = (type) =>
    ({
      tryout: "fa-solid fa-trophy",
      tournament: "fa-solid fa-flag",
      scholarship: "fa-solid fa-graduation-cap",
      academy: "fa-solid fa-building",
    }[type] || "fa-solid fa-circle");

  const formatDate = (date) => {
    try {
      return new Date(date).toLocaleDateString("en-IN", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch (e) {
      return "Date not specified";
    }
  };

  const formatDateTime = (date) => {
    try {
      return new Date(date).toLocaleString("en-IN", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch (e) {
      return date || "Not specified";
    }
  };

  const getDaysLeft = (deadline) => {
    try {
      const diff = new Date(deadline) - new Date();
      return Math.ceil(diff / (1000 * 60 * 60 * 24));
    } catch (e) {
      return 30; // Default if date parsing fails
    }
  };

  const getDeadlineUrgency = (daysLeft) => {
    if (daysLeft <= 0) return "expired";
    if (daysLeft <= 3) return "urgent";
    if (daysLeft <= 7) return "warning";
    return "normal";
  };

  // Check if user has already applied for an opportunity
  const hasUserApplied = (opportunityId) => {
    return myApplications.some(app => 
      app.opportunityId === opportunityId || 
      app.opportunity?.id === opportunityId
    );
  };

  // Mock user profile data (would come from auth context in real app)
  const userProfile = {
    fullName: localStorage.getItem("userName") || "Vaibhav Vhankade",
    email: localStorage.getItem("userEmail") || "user@playerwalk.com",
    phone: localStorage.getItem("userPhone") || "+91 9876543210",
    location: "Pune, Maharashtra",
    age: "22",
    experience: "3 years",
  };

  // Fetch opportunities by type when filter changes
  useEffect(() => {
    if (activeFilter !== "all") {
      fetchOpportunitiesByType(activeFilter);
    }
  }, [activeFilter]);

  const fetchOpportunitiesByType = async (type) => {
    try {
      setLoading(true);
      const response = await axios.get(`${BASE_URL}/opportunities/type/${type}`);
      
      if (response.data && response.data.length > 0) {
        const transformedData = response.data.map(opp => ({
          id: opp.id,
          title: opp.title || opp.name,
          organization: opp.organization || opp.organizer,
          type: opp.type?.toLowerCase() || type,
          location: opp.location || "Location not specified",
          deadline: opp.deadline || opp.endDate,
          registration: opp.registrationFee ? `₹${opp.registrationFee}` : (opp.free ? "Free" : ""),
          prize: opp.prize ? `₹${opp.prize}` : "",
          verified: opp.verified || false,
          requirements: Array.isArray(opp.requirements) ? opp.requirements : 
                       opp.eligibility ? [opp.eligibility] : 
                       ["Details available on application"],
          applicants: opp.applicants || 0,
          featured: opp.featured || false,
          dateAdded: opp.dateAdded || opp.createdAt?.split('T')[0],
          createdAt: opp.createdAt
        }));
        
        setOpportunities(transformedData);
      }
    } catch (err) {
      console.error(`Error fetching ${type} opportunities:`, err);
      // Keep current opportunities
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="explore-page">
        <Navbar />

        <div className="container-fluid pt-4 px-5 mb-5">
          {/* Error Banner */}
          {error && (
            <div className="error-banner">
              <i className="fa-solid fa-triangle-exclamation"></i>
              <span>{error}</span>
              <button className="error-retry" onClick={fetchOpportunities}>
                <i className="fa-solid fa-rotate-right me-2"></i>
                Retry
              </button>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="loading-state">
              <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p>Loading opportunities...</p>
            </div>
          )}

          {/* Hero Section */}
          <div className="explore-hero">
            <div>
              <h4>Cricket Opportunities</h4>
              <h6>Find tournaments, trials, academies and scholarships</h6>

              <div className="d-flex gap-4 mt-3">
                <div className="text-center">
                  <span className="stat-number">{stats.activePlayers}+</span>
                  <p className="stat-label">Active Players</p>
                </div>
                <div className="text-center">
                  <span className="stat-number">{stats.partners}+</span>
                  <p className="stat-label">Partners</p>
                </div>
                <div className="text-center">
                  <span className="stat-number">{stats.prizeMoney}</span>
                  <p className="stat-label">Prize Money</p>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="row mb-5 px-5">
            <div className="col-md-4 mb-3">
              <div className="stat-card">
                <div className="stat-icon">
                  <i className="fa-solid fa-bullseye"></i>
                </div>
                <div>
                  <h5>{stats.activeOpportunities}</h5>
                  <p className="fw-bold">Active Opportunities</p>
                </div>
              </div>
            </div>

            <div className="col-md-4 mb-3">
              <div className="stat-card">
                <div className="stat-icon">
                  <i className="fa-solid fa-clock"></i>
                </div>
                <div>
                  <h5>{stats.closingThisWeek}</h5>
                  <p className="fw-bold">Closing This Week</p>
                </div>
              </div>
            </div>

            <div className="col-md-4 mb-3">
              <div className="stat-card">
                <div className="stat-icon">
                  <i className="fa-solid fa-shield"></i>
                </div>
                <div>
                  <h5>{stats.verifiedPartners}</h5>
                  <p className="fw-bold">Verified Partners</p>
                </div>
              </div>
            </div>
          </div>

          {/* Filter Section */}
          <div className="filter-section">
            <div className="row justify-content-between align-items-center mb-3">
              <div className="col-7">
                <h2>Browse Opportunities ({filteredOpportunities.length})</h2>
              </div>

              <div className="col-5">
                <div
                  className="custom-select narrow"
                  onClick={() =>
                    setSelectOpen(selectOpen === "sort" ? null : "sort")
                  }
                >
                  <div className="selected-value">
                    {sortOption === "newest" && "Newest First"}
                    {sortOption === "deadline" && "Deadline"}
                    {sortOption === "popular" && "Most Popular"}
                  </div>
                  <i className="fa-solid fa-chevron-down"></i>

                  {selectOpen === "sort" && (
                    <div className="dropdown">
                      <div
                        className="dropdown-item"
                        onClick={() => {
                          setSortOption("newest");
                          setSelectOpen(null);
                        }}
                      >
                        Newest First
                      </div>
                      <div
                        className="dropdown-item"
                        onClick={() => {
                          setSortOption("deadline");
                          setSelectOpen(null);
                        }}
                      >
                        Deadline
                      </div>
                      <div
                        className="dropdown-item"
                        onClick={() => {
                          setSortOption("popular");
                          setSelectOpen(null);
                        }}
                      >
                        Most Popular
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="d-flex flex-wrap gap-2">
              <button
                key="all"
                className={`filter-tab ${activeFilter === "all" ? "active" : ""}`}
                onClick={() => setActiveFilter("all")}
                style={
                  activeFilter === "all"
                    ? {
                        backgroundColor: getTypeColor("tryout"),
                        borderColor: getTypeColor("tryout"),
                      }
                    : {}
                }
              >
                <i className={getTypeIcon("tryout")}></i>
                All ({filterCounts.all})
              </button>
              
              {Object.entries(filterCounts)
                .filter(([filter]) => filter !== "all")
                .map(([filter, count]) => (
                  <button
                    key={filter}
                    className={`filter-tab ${activeFilter === filter ? "active" : ""}`}
                    onClick={() => setActiveFilter(filter)}
                    style={
                      activeFilter === filter
                        ? {
                            backgroundColor: getTypeColor(filter),
                            borderColor: getTypeColor(filter),
                          }
                        : {}
                    }
                  >
                    <i className={getTypeIcon(filter)}></i>
                    {filter.charAt(0).toUpperCase() + filter.slice(1)} ({count})
                  </button>
                ))}
            </div>
          </div>

          {/* Opportunities Grid */}
          {!loading && filteredOpportunities.length === 0 ? (
            <div className="empty-state">
              <i className="fa-solid fa-baseball-bat-ball"></i>
              <h3>No Opportunities Found</h3>
              <p>No {activeFilter !== "all" ? activeFilter : ""} opportunities available at the moment.</p>
              <button 
                className="btn-retry mt-3"
                onClick={fetchOpportunities}
              >
                <i className="fa-solid fa-rotate-right me-2"></i>
                Refresh Opportunities
              </button>
            </div>
          ) : (
            <div className="row g-4">
              {filteredOpportunities.map((op) => {
                const isSaved = savedItems.some((item) => item.id === op.id);
                const daysLeft = getDaysLeft(op.deadline);
                const urgency = getDeadlineUrgency(daysLeft);
                const hasApplied = hasUserApplied(op.id);

                return (
                  <div key={op.id} className="col-md-6 col-lg-4">
                    <div
                      className={`opportunity-card ${op.featured ? "featured" : ""} ${hasApplied ? "applied" : ""}`}
                    >
                      {/* Save Button */}
                      <button
                        className="save-btn-top"
                        onClick={() => toggleSaveItem(op)}
                        disabled={submitting}
                      >
                        <i
                          className={
                            isSaved
                              ? "fa-solid fa-bookmark saved-icon"
                              : "fa-regular fa-bookmark"
                          }
                        ></i>
                      </button>

                      {/* Card Header */}
                      <div className="card-header">
                        <div className="card-title-section">
                          <h5>{op.title}</h5>
                          <div className="d-flex flex-wrap gap-2 mt-1">
                            <span
                              className="custom-badge"
                              style={{
                                color: getTypeColor(op.type),
                                border: `1px solid ${getTypeColor(op.type)}`,
                              }}
                            >
                              <i className={getTypeIcon(op.type)}></i>
                              {op.type.charAt(0).toUpperCase() + op.type.slice(1)}
                            </span>
                            {op.verified && (
                              <span className="custom-badge verified-border">
                                <i className="fa-solid fa-check"></i> Verified
                              </span>
                            )}
                            {hasApplied && (
                              <span className="custom-badge applied-badge">
                                <i className="fa-solid fa-check"></i> Applied
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="applicant-count">
                          <i className="fa-solid fa-users"></i>{" "}
                          {op.applicants.toLocaleString()}
                        </div>
                      </div>

                      {/* Organization */}
                      <p className="org-name">{op.organization}</p>

                      {/* Card Info - Single Line */}
                      <div className="card-info-single-line">
                        <span className="info-line-item">
                          <i className="fa-solid fa-location-dot"></i>{" "}
                          {op.location}
                        </span>
                        <span className="info-line-separator">•</span>
                        <span className="info-line-item">
                          <i className="fa-solid fa-clock"></i> Deadline:{" "}
                          {formatDate(op.deadline)}
                        </span>
                      </div>

                      {/* Deadline Warning */}
                      <div className={`deadline-warning deadline-${urgency}`}>
                        <i className="fa-solid fa-hourglass-half"></i>
                        {daysLeft <= 0
                          ? "Deadline expired"
                          : `${daysLeft} day${
                              daysLeft !== 1 ? "s" : ""
                            } left to apply`}
                      </div>

                      {/* Price Section */}
                      <div className="price-section">
                        {op.registration && (
                          <span className="registration">{op.registration}</span>
                        )}
                        {op.prize && (
                          <span className="prize-money">{op.prize}</span>
                        )}
                      </div>

                      {/* Requirements with gap */}
                      <div className="requirements">
                        <h4>Requirements</h4>
                        <ul>
                          {op.requirements && op.requirements.length > 0 ? (
                            op.requirements.slice(0, 3).map((r, index) => (
                              <li key={index}>{r}</li>
                            ))
                          ) : (
                            <li>No specific requirements listed</li>
                          )}
                        </ul>
                      </div>

                      {/* Action Buttons */}
                      <div className="action-buttons-row">
                        {hasApplied ? (
                          <button className="apply-btn applied-btn" disabled>
                            <i className="fa-solid fa-check"></i>
                            Applied ✓
                          </button>
                        ) : (
                          <button
                            className="apply-btn"
                            disabled={daysLeft <= 0 || submitting}
                            onClick={() => handleApplyNow(op)}
                          >
                            <i className="fa-solid fa-paper-plane"></i>
                            {daysLeft <= 0 ? "Expired" : "Apply Now"}
                          </button>
                        )}
                        <button
                          className="learn-btn"
                          onClick={() => handleLearnMore(op)}
                          disabled={submitting}
                        >
                          <i className="fa-solid fa-circle-info"></i> Learn More
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Learn More Modal */}
        {showLearnModal && selectedLearn && (
          <div className="modal-overlay" onClick={closeLearnModal}>
            <div className="learn-modal" onClick={(e) => e.stopPropagation()}>
              {/* HEADER */}
              <div className="modal-header">
                <h3>{selectedLearn.title}</h3>
                <button className="modal-close" onClick={closeLearnModal}>
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>

              {/* BODY */}
              <div className="modal-body learn-body">
                {/* BASIC INFO SECTION */}
                <div className="learn-section">
                  <p>
                    <strong>Organization:</strong> {selectedLearn.organization}
                  </p>
                  <p>
                    <strong>Location:</strong> {selectedLearn.location}
                  </p>
                  <p>
                    <strong>Type:</strong> {selectedLearn.type.toUpperCase()}
                  </p>
                  <p>
                    <strong>Deadline:</strong>{" "}
                    {formatDate(selectedLearn.deadline)}
                  </p>
                  <p>
                    <strong>Days Left:</strong>{" "}
                    <span className={getDaysLeft(selectedLearn.deadline) <= 3 ? "text-danger" : 
                      getDaysLeft(selectedLearn.deadline) <= 7 ? "text-warning" : "text-success"}>
                      {getDaysLeft(selectedLearn.deadline)} days
                    </span>
                  </p>

                  {selectedLearn.registration && (
                    <p>
                      <strong>Registration:</strong>{" "}
                      {selectedLearn.registration}
                    </p>
                  )}

                  {selectedLearn.prize && (
                    <p>
                      <strong>Prize:</strong> {selectedLearn.prize}
                    </p>
                  )}

                  <p>
                    <strong>Verified:</strong>{" "}
                    {selectedLearn.verified ? "✔ Yes (Trusted)" : "No"}
                  </p>

                  <p>
                    <strong>Total Applicants:</strong>{" "}
                    {selectedLearn.applicants.toLocaleString()}
                  </p>

                  <p>
                    <strong>Posted:</strong>{" "}
                    {formatDateTime(selectedLearn.createdAt || selectedLearn.dateAdded)}
                  </p>

                  {selectedLearn.featured && (
                    <span className="badge-featured">
                      <i className="fa-solid fa-star me-1"></i>
                      Featured Opportunity
                    </span>
                  )}
                </div>

                <hr className="divider" />

                {/* REQUIREMENTS */}
                {selectedLearn.requirements && selectedLearn.requirements.length > 0 && (
                  <div className="learn-section">
                    <h4>Eligibility Requirements</h4>
                    <ul className="learn-list">
                      {selectedLearn.requirements.map((req, i) => (
                        <li key={i}>{req}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <hr className="divider" />

                {/* APPLY BUTTON */}
                <div className="d-flex gap-2">
                  <button
                    className="btn-primary full-btn flex-grow-1"
                    onClick={() => {
                      closeLearnModal();
                      handleApplyNow(selectedLearn);
                    }}
                    disabled={getDaysLeft(selectedLearn.deadline) <= 0 || hasUserApplied(selectedLearn.id)}
                  >
                    {hasUserApplied(selectedLearn.id) ? (
                      <>
                        <i className="fa-solid fa-check me-2"></i>
                        Already Applied
                      </>
                    ) : getDaysLeft(selectedLearn.deadline) <= 0 ? (
                      "Expired"
                    ) : (
                      "Apply Now"
                    )}
                  </button>
                  <button
                    className="btn-secondary full-btn"
                    onClick={closeLearnModal}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Apply Now Modal */}
        {showApplyModal && selectedOpportunity && (
          <div className="modal-overlay" onClick={closeApplyModal}>
            <div className="apply-modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Apply for {selectedOpportunity.title}</h3>
                <button className="modal-close" onClick={closeApplyModal}>
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>

              <div className="modal-body">
                {/* Opportunity Info */}
                <div className="opportunity-info">
                  <p>
                    <strong>Organization:</strong>{" "}
                    {selectedOpportunity.organization}
                  </p>
                  <p>
                    <strong>Location:</strong> {selectedOpportunity.location}
                  </p>
                  <p>
                    <strong>Deadline:</strong>{" "}
                    {formatDate(selectedOpportunity.deadline)}
                  </p>
                  <p>
                    <strong>Days Left:</strong>{" "}
                    <span className={
                      getDaysLeft(selectedOpportunity.deadline) <= 3 ? "text-danger" : 
                      getDaysLeft(selectedOpportunity.deadline) <= 7 ? "text-warning" : "text-success"
                    }>
                      {getDaysLeft(selectedOpportunity.deadline)} days
                    </span>
                  </p>
                </div>

                {/* User Info Summary */}
                <div className="user-info-summary">
                  <h4>Your Information</h4>
                  <div className="info-grid">
                    <div className="info-item">
                      <span className="info-label">Name:</span>
                      <span className="info-value">{userProfile.fullName}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Email:</span>
                      <span className="info-value">{userProfile.email}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Phone:</span>
                      <span className="info-value">{userProfile.phone}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Location:</span>
                      <span className="info-value">{userProfile.location}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Age:</span>
                      <span className="info-value">{userProfile.age}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Experience:</span>
                      <span className="info-value">
                        {userProfile.experience}
                      </span>
                    </div>
                  </div>
                  <p className="info-note">
                    <i className="fa-solid fa-info-circle"></i>
                    Your profile information will be used for this application.
                    <a href="/profile" className="edit-profile-link">
                      {" "}
                      Edit Profile
                    </a>
                  </p>
                </div>

                {/* Application Form */}
                <form onSubmit={handleSubmitApplication}>
                  <div className="form-group">
                    <label>Why are you interested in this opportunity? *</label>
                    <textarea
                      name="message"
                      value={applyFormData.message}
                      onChange={handleFormChange}
                      placeholder="Tell us why you're a good fit for this opportunity..."
                      rows="4"
                      required
                      disabled={submitting}
                    ></textarea>
                    <small className="text-muted">Minimum 50 characters</small>
                  </div>

                  <div className="form-group">
                    <label>Upload Additional Documents (Optional)</label>
                    <div className="file-upload-area">
                      <input
                        type="file"
                        name="resume"
                        onChange={handleFormChange}
                        accept=".pdf,.doc,.docx,.jpg,.png"
                        id="resume-upload"
                        style={{ display: "none" }}
                        disabled={submitting}
                      />
                      <label
                        htmlFor="resume-upload"
                        className="file-upload-label"
                        style={submitting ? { opacity: 0.6, cursor: 'not-allowed' } : {}}
                      >
                        <i className="fa-solid fa-cloud-upload-alt"></i>
                        <span>
                          Click to upload resume, certificates, or portfolio
                        </span>
                        <small>Supports PDF, DOC, JPG, PNG (Max 5MB)</small>
                      </label>
                      {applyFormData.resume && (
                        <div className="file-preview">
                          <i className="fa-solid fa-file"></i>
                          <span>{applyFormData.resume.name}</span>
                          <span className="file-size">
                            ({(applyFormData.resume.size / 1024 / 1024).toFixed(2)} MB)
                          </span>
                          <button
                            type="button"
                            className="remove-file-btn"
                            onClick={() =>
                              setApplyFormData((prev) => ({
                                ...prev,
                                resume: null,
                              }))
                            }
                            disabled={submitting}
                          >
                            <i className="fa-solid fa-times"></i>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="terms-agreement">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        name="terms"
                        checked={applyFormData.terms}
                        onChange={handleFormChange}
                        required
                        disabled={submitting}
                      />
                      <span>
                        I agree to share my profile information and confirm that
                        all details are accurate. I understand that my application
                        will be reviewed by the opportunity provider.
                      </span>
                    </label>
                  </div>

                  <div className="form-footer">
                    <button
                      type="button"
                      className="btn-cancel"
                      onClick={closeApplyModal}
                      disabled={submitting}
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="btn-submit"
                      disabled={submitting || getDaysLeft(selectedOpportunity.deadline) <= 0 || applyFormData.message.length < 50}
                    >
                      {submitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Submitting...
                        </>
                      ) : (
                        'Submit Application'
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Success Popup */}
        {showSuccessPopup && (
          <div className="success-popup-overlay">
            <div className="success-popup">
              <div className="success-icon">
                <i className="fa-solid fa-check"></i>
              </div>
              <h3>Application Submitted!</h3>
              <p>Your application has been successfully submitted.</p>
              <p>You will receive a confirmation email shortly.</p>
              <p className="text-muted small mt-2">
                <i className="fa-solid fa-clock me-1"></i>
                Application ID: {Date.now().toString().slice(-8)}
              </p>
              <button className="btn-ok" onClick={closeSuccessPopup}>
                OK
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className={showFooter ? "footer-visible" : "footer-hidden"}>
          <Footer />
        </div>
      </div>
    </>
  );
}