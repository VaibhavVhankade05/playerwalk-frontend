import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import BASE_URL from "../config";
import "../styles/login.css";
import logo from "../assets/Logo.png";

// Create axios instance with base URL
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export default function Login() {
  const navigate = useNavigate();

  // Check for existing token on component mount
  const [authToken, setAuthToken] = useState(localStorage.getItem("token"));
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const [view, setView] = useState("login");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Phone signup fields
  const [signupPhone, setSignupPhone] = useState("");
  const [signupFullName, setSignupFullName] = useState("");
  const [signupPassword, setSignupPassword] = useState("");

  // Email signup fields
  const [signupEmail, setSignupEmail] = useState("");
  const [signupEmailFullName, setSignupEmailFullName] = useState("");
  const [signupEmailPassword, setSignupEmailPassword] = useState("");

  // OTP states
  const [generatedOtp, setGeneratedOtp] = useState(null);
  const [enteredOtp, setEnteredOtp] = useState("");
  const [otpContext, setOtpContext] = useState(null);

  const [message, setMessage] = useState("");

  // Check authentication on mount
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      setAuthToken(token);
      // Redirect to home if already logged in
      navigate("/home");
    }
    setInitialLoading(false);
  }, [navigate]);

  // Show loading spinner while checking auth
  if (initialLoading) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ height: "100vh", backgroundColor: "#000" }}
      >
        <div className="spinner-border text-orange" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  // Redirect to home if already authenticated (this is a fallback)
  if (authToken) {
    navigate("/home");
    return null;
  }

  /* ---------------- Helpers ---------------- */
  function showMsg(msg) {
    setMessage(msg);
    setTimeout(() => setMessage(""), 3500);
  }

  /* ---------------- API Call Functions ---------------- */

  // Phone Signup - Send OTP
  const sendSignupOtp = async (requestData) => {
    try {
      const response = await axios.post(
        `${BASE_URL}/auth/signup/phone/send-otp`,
        requestData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  };

  // Phone Signup - Verify OTP
  const verifySignupOtp = async (requestData) => {
    try {
      const response = await axios.post(
        `${BASE_URL}/auth/signup/phone/verify`,
        requestData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  };

  // Email Signup
  const submitEmailSignupApi = async (requestData) => {
    try {
      const response = await axios.post(
        `${BASE_URL}/auth/signup/email`,
        requestData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  };

  // Phone Login - Send OTP
  const sendLoginOtp = async (requestData) => {
    try {
      const response = await axios.post(
        `${BASE_URL}/auth/login/phone/send-otp`,
        requestData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  };

  // Phone Login - Verify OTP
  const verifyPhoneLoginOtpApi = async (requestData) => {
    try {
      const response = await axios.post(
        `${BASE_URL}/auth/login/phone/verify-otp`,
        requestData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  };

  // Email Login
  const submitEmailLoginApi = async (requestData) => {
    try {
      const response = await axios.post(
        `${BASE_URL}/auth/login/email`,
        requestData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  };

  /* ---------------- Phone signup flow ---------------- */
  async function startPhoneSignup() {
    if (
      !signupFullName.trim() ||
      !signupPhone.trim() ||
      !signupPassword.trim()
    ) {
      showMsg("Please fill full name, phone and password");
      return;
    }

    setLoading(true);
    try {
      const requestData = {
        phone: signupPhone,
        fullName: signupFullName,
        password: signupPassword,
      };

      const response = await sendSignupOtp(requestData);

      if (response && response.success) {
        // ⭐ SHOW OTP FROM BACKEND (DEV MODE ONLY)
        if (response.otp) {
          console.log("Signup OTP:", response.otp);
          setGeneratedOtp(response.otp);
          
          // Show OTP message for 5 seconds
          const otpMessage = `OTP sent: ${response.otp}`;
          showMsg(otpMessage);
          
          // Auto-hide OTP from display after 10 seconds for security
          setTimeout(() => {
            setGeneratedOtp(null);
          }, 10000);
        } else {
          showMsg("OTP sent to your phone");
        }

        // Delay view transition slightly for better UX
        setTimeout(() => {
          setOtpContext({
            type: "phone-signup",
            phone: signupPhone,
            fullName: signupFullName,
            password: signupPassword,
          });
          setView("phoneSignupOtp");
          setEnteredOtp(""); // Clear previous OTP
        }, 500);
      } else {
        showMsg(response?.message || "Failed to send OTP");
      }
    } catch (error) {
      console.error("Send OTP error:", error);
      showMsg(
        error.response?.data?.message || "Failed to send OTP. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function verifyPhoneSignupOtp() {
    if (!enteredOtp.trim()) {
      showMsg("Please enter OTP");
      return;
    }

    setLoading(true);
    try {
      const requestData = {
        phone: otpContext.phone,
        otp: enteredOtp,
        fullName: otpContext.fullName,
        password: otpContext.password,
      };

      const response = await verifySignupOtp(requestData);

      if (response && response.token) {
        // Save token to localStorage
        localStorage.setItem("token", response.token);
        setAuthToken(response.token);

        if (response.user) {
          localStorage.setItem("user", JSON.stringify(response.user));
        }

        setGeneratedOtp(null);
        setEnteredOtp("");
        showMsg("Signup successful!");
        
        // Delay navigation for better UX
        setTimeout(() => {
          navigate("/home");
        }, 1000);
      } else {
        showMsg(response?.message || "Verification failed");
      }
    } catch (error) {
      console.error("Verify OTP error:", error);
      showMsg(
        error.response?.data?.message || "Invalid OTP. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  /* ---------------- Email signup ---------------- */
  async function submitEmailSignup() {
    if (
      !signupEmailFullName.trim() ||
      !signupEmail.trim() ||
      !signupEmailPassword.trim()
    ) {
      showMsg("Please fill full name, email and password");
      return;
    }

    setLoading(true);
    try {
      const requestData = {
        email: signupEmail,
        fullName: signupEmailFullName,
        password: signupEmailPassword,
      };

      const response = await submitEmailSignupApi(requestData);

      if (response && response.token) {
        // Save token to localStorage
        localStorage.setItem("token", response.token);
        setAuthToken(response.token);

        if (response.user) {
          localStorage.setItem("user", JSON.stringify(response.user));
        }

        showMsg("Signup successful!");
        
        // Delay navigation for better UX
        setTimeout(() => {
          navigate("/home");
        }, 1000);
      } else {
        showMsg(response?.message || "Signup failed");
      }
    } catch (error) {
      console.error("Email signup error:", error);
      showMsg(
        error.response?.data?.message || "Signup failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  /* ---------------- Login flows ---------------- */
  // Email login (email + password)
  async function submitEmailLogin() {
    if (!email.trim() || !password.trim()) {
      showMsg("Please fill email and password");
      return;
    }

    setLoading(true);
    try {
      const requestData = {
        email: email,
        password: password,
      };

      const response = await submitEmailLoginApi(requestData);

      if (response && response.token) {
        // Save token to localStorage
        localStorage.setItem("token", response.token);
        setAuthToken(response.token);

        if (response.user) {
          localStorage.setItem("user", JSON.stringify(response.user));
        }

        showMsg("Login successful");
        
        // Delay navigation for better UX
        setTimeout(() => {
          navigate("/home");
        }, 1000);
      } else {
        showMsg(response?.message || "Login failed");
      }
    } catch (error) {
      console.error("Email login error:", error);
      showMsg(error.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  }

  // Phone login (phone + password) -> then OTP
  async function startPhoneLogin() {
    if (!phone.trim() || !password.trim()) {
      showMsg("Please fill phone and password");
      return;
    }

    setLoading(true);
    try {
      const requestData = {
        phone: phone,
        password: password,
      };

      const response = await sendLoginOtp(requestData);

      if (response && (response.success || response.otp)) {
        // ⭐ SHOW OTP FROM BACKEND (DEV MODE ONLY)
        if (response.otp) {
          console.log("Login OTP:", response.otp);
          setGeneratedOtp(response.otp);
          
          // Show OTP message for 5 seconds
          const otpMessage = `OTP sent: ${response.otp}`;
          showMsg(otpMessage);
          
          // Auto-hide OTP from display after 10 seconds for security
          setTimeout(() => {
            setGeneratedOtp(null);
          }, 10000);
        } else {
          showMsg("OTP sent to your phone");
        }
        
        // Delay view transition slightly for better UX
        setTimeout(() => {
          setOtpContext({ 
            type: "phone-login", 
            phone: phone 
          });
          setView("otp");
          setEnteredOtp(""); // Clear previous OTP
        }, 500);
      } else {
        showMsg(response?.message || "Failed to send OTP");
      }
    } catch (error) {
      console.error("Send login OTP error:", error);
      showMsg(error.response?.data?.message || "Invalid phone or password");
    } finally {
      setLoading(false);
    }
  }

  async function verifyPhoneLoginOtp() {
    if (!enteredOtp.trim()) {
      showMsg("Please enter OTP");
      return;
    }

    setLoading(true);
    try {
      const requestData = {
        phone: phone,
        otp: enteredOtp,
      };

      const response = await verifyPhoneLoginOtpApi(requestData);

      if (response && response.token) {
        // Save token to localStorage
        localStorage.setItem("token", response.token);
        setAuthToken(response.token);

        if (response.user) {
          localStorage.setItem("user", JSON.stringify(response.user));
        }

        setGeneratedOtp(null);
        setEnteredOtp("");
        showMsg("Login successful");
        
        // Delay navigation for better UX
        setTimeout(() => {
          navigate("/home");
        }, 1000);
      } else {
        showMsg(response?.message || "Verification failed");
      }
    } catch (error) {
      console.error("Verify login OTP error:", error);
      showMsg(
        error.response?.data?.message || "Invalid OTP. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  /* ---------------- Google OAuth ---------------- */
  function handleGoogleLogin() {
    // Redirect to backend Google OAuth endpoint
    window.location.href = `${BASE_URL}/auth/login/google/start`;
  }

  /* ---------------- Loading State ---------------- */
  if (loading) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ height: "100vh", backgroundColor: "#000" }}
      >
        <div className="spinner-border text-orange" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  /* ---------------- UI ---------------- */
  return (
    <div className="container login-landing">
      <div className="row w-100 align-items-center">
        {/* LEFT */}
        <div className="col-lg-6 col-md-12 left-section">
          <img src={logo} alt="PlayerWalk Logo" className="left-logo" />
          <h1 className="headline">
            Where Sports <br />
            <span className="orange">Dreams Connect</span>
          </h1>
          <p className="subtitle">
            Join India's premier multi-sport discovery platform. Connect with
            players, coaches, and academies.
          </p>

          <div className="features">
            <div className="feature-item">
              <div className="icon-box">
                <i className="fa-solid fa-users"></i>
              </div>
              <div>
                <p className="feature-title">10K+ Players</p>
                <p className="feature-text">Active sports community</p>
              </div>
            </div>

            <div className="feature-item">
              <div className="icon-box">
                <i className="fa-solid fa-trophy"></i>
              </div>
              <div>
                <p className="feature-title">500+ Coaches</p>
                <p className="feature-text">Expert guidance available</p>
              </div>
            </div>

            <div className="feature-item">
              <div className="icon-box">
                <i className="fa-solid fa-shield"></i>
              </div>
              <div>
                <p className="feature-title">Verified Profiles</p>
                <p className="feature-text">Trusted by sports community</p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="col-lg-6 col-md-12 d-flex justify-content-center mt-4 mt-lg-0">
          <div className="login-card">
            {message && <div className="message-box">{message}</div>}

            {/* OTP Display for Development - Auto-hides after 10 seconds */}
            {generatedOtp && (
              <div className="alert alert-info text-center mb-3 fade-in">
                <small>Dev Mode: OTP = <strong>{generatedOtp}</strong> (auto-hides in 10s)</small>
              </div>
            )}

            {/* Login main */}
            {view === "login" && (
              <>
                <h2>Welcome Back</h2>
                <p className="card-subtext">
                  Sign in to continue your sports journey
                </p>

                <div
                  className="login-option google-hover"
                  onClick={handleGoogleLogin}
                >
                  <i className="fa-brands fa-google"></i>
                  <span>Continue with Google</span>
                </div>

                <p className="or-text">or continue with</p>

                <div
                  className="login-option"
                  onClick={() => {
                    setPhone("");
                    setPassword("");
                    setGeneratedOtp(null);
                    setView("phone-login-form");
                  }}
                >
                  <i className="fa-solid fa-phone"></i>
                  <span>Phone Number</span>
                </div>

                <div
                  className="login-option"
                  onClick={() => {
                    setEmail("");
                    setPassword("");
                    setGeneratedOtp(null);
                    setView("email-login-form");
                  }}
                >
                  <i className="fa-solid fa-envelope"></i>
                  <span>Email Address</span>
                </div>

                <p className="terms">
                  By continuing, you agree to PlayerWalk's Terms of Service and
                  Privacy Policy.
                </p>

                <p className="signup-text">
                  Don't have an account?{" "}
                  <span
                    className="orange-link"
                    onClick={() => {
                      setGeneratedOtp(null);
                      setView("signup");
                    }}
                  >
                    Sign up
                  </span>
                </p>
              </>
            )}

            {/* Signup main */}
            {view === "signup" && (
              <>
                <h2>Create Account</h2>
                <p className="card-subtext">
                  Choose how you'd like to create your account
                </p>

                <div
                  className="login-option google-hover"
                  onClick={handleGoogleLogin}
                >
                  <i className="fa-brands fa-google"></i>
                  <span>Continue with Google</span>
                </div>

                <p className="or-text">or continue with</p>

                <div
                  className="login-option"
                  onClick={() => {
                    setSignupFullName("");
                    setSignupPhone("");
                    setSignupPassword("");
                    setGeneratedOtp(null);
                    setView("phone-signup-form");
                  }}
                >
                  <i className="fa-solid fa-phone"></i>
                  <span>Phone Number</span>
                </div>

                <div
                  className="login-option"
                  onClick={() => {
                    setSignupEmailFullName("");
                    setSignupEmail("");
                    setSignupEmailPassword("");
                    setGeneratedOtp(null);
                    setView("email-signup-form");
                  }}
                >
                  <i className="fa-solid fa-envelope"></i>
                  <span>Email Address</span>
                </div>

                <p className="terms">
                  By continuing, you agree to PlayerWalk's Terms of Service and
                  Privacy Policy
                </p>

                <p className="signup-text">
                  Already have an account?{" "}
                  <span
                    className="orange-link"
                    onClick={() => {
                      setGeneratedOtp(null);
                      setView("login");
                    }}
                  >
                    Sign in
                  </span>
                </p>
              </>
            )}

            {/* Phone signup form */}
            {view === "phone-signup-form" && (
              <>
                <h2>Sign up with Phone</h2>
                <p className="card-subtext">Enter details to create account</p>

                <label className="mb-2 mt-3">Full Name</label>
                <input
                  className="form-control phone-input"
                  placeholder="Your full name"
                  value={signupFullName}
                  onChange={(e) => setSignupFullName(e.target.value)}
                  disabled={loading}
                />

                <label className="mb-2 mt-3">Phone</label>
                <input
                  className="form-control phone-input"
                  placeholder="+91 98765 43210"
                  value={signupPhone}
                  onChange={(e) => setSignupPhone(e.target.value)}
                  disabled={loading}
                />

                <label className="mb-2 mt-3">Password</label>
                <input
                  type="password"
                  className="form-control phone-input"
                  placeholder="Password"
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  disabled={loading}
                />

                <button
                  className="btn btn-orange w-100 mt-4"
                  onClick={startPhoneSignup}
                  disabled={loading}
                >
                  {loading ? "Sending..." : "Send OTP & Continue"}
                </button>
                <button
                  className="btn-back w-100 mt-3"
                  onClick={() => {
                    setGeneratedOtp(null);
                    setView("signup");
                  }}
                  disabled={loading}
                >
                  <i className="fa-solid fa-arrow-left"></i> Back
                </button>
              </>
            )}

            {/* Phone signup OTP verify */}
            {view === "phoneSignupOtp" && (
              <>
                <h2>Verify OTP</h2>
                <p className="card-subtext">
                  Enter the OTP sent to {otpContext?.phone}
                </p>

                <input
                  className="form-control otp-input"
                  placeholder="Enter 6-digit OTP"
                  value={enteredOtp}
                  onChange={(e) => setEnteredOtp(e.target.value)}
                  disabled={loading}
                  maxLength="6"
                />
                
                {/* Resend OTP option */}
                <div className="text-center mt-3">
                  <small>
                    Didn't receive OTP?{" "}
                    <button 
                      className="btn-link p-0 border-0 bg-transparent text-orange"
                      onClick={startPhoneSignup}
                      disabled={loading}
                    >
                      Resend
                    </button>
                  </small>
                </div>

                <button
                  className="btn btn-orange w-100 mt-4"
                  onClick={verifyPhoneSignupOtp}
                  disabled={loading}
                >
                  {loading ? "Verifying..." : "Verify & Create Account"}
                </button>
                <button
                  className="btn-back w-100 mt-3"
                  onClick={() => {
                    setGeneratedOtp(null);
                    setView("phone-signup-form");
                  }}
                  disabled={loading}
                >
                  <i className="fa-solid fa-arrow-left"></i> Back
                </button>
              </>
            )}

            {/* Email signup form */}
            {view === "email-signup-form" && (
              <>
                <h2>Sign up with Email</h2>
                <p className="card-subtext">Enter details to create account</p>

                <label className="mb-2 mt-3">Full Name</label>
                <input
                  className="form-control email-input"
                  placeholder="Your full name"
                  value={signupEmailFullName}
                  onChange={(e) => setSignupEmailFullName(e.target.value)}
                  disabled={loading}
                />

                <label className="mb-2 mt-3">Email</label>
                <input
                  className="form-control email-input"
                  placeholder="you@example.com"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  disabled={loading}
                />

                <label className="mb-2 mt-3">Password</label>
                <input
                  type="password"
                  className="form-control email-input"
                  placeholder="Password"
                  value={signupEmailPassword}
                  onChange={(e) => setSignupEmailPassword(e.target.value)}
                  disabled={loading}
                />

                <button
                  className="btn btn-orange w-100 mt-4"
                  onClick={submitEmailSignup}
                  disabled={loading}
                >
                  {loading ? "Creating..." : "Create Account"}
                </button>
                <button
                  className="btn-back w-100 mt-3"
                  onClick={() => {
                    setGeneratedOtp(null);
                    setView("signup");
                  }}
                  disabled={loading}
                >
                  <i className="fa-solid fa-arrow-left"></i> Back
                </button>
              </>
            )}

            {/* Phone login form */}
            {view === "phone-login-form" && (
              <>
                <h2>Sign in with Phone</h2>
                <p className="card-subtext">Enter phone & password</p>

                <label className="mb-2 mt-3">Phone</label>
                <input
                  className="form-control phone-input"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={loading}
                />

                <label className="mb-2 mt-3">Password</label>
                <input
                  type="password"
                  className="form-control phone-input"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />

                <button
                  className="btn btn-orange w-100 mt-4"
                  onClick={startPhoneLogin}
                  disabled={loading}
                >
                  {loading ? "Sending..." : "Send OTP"}
                </button>
                <button
                  className="btn-back w-100 mt-3"
                  onClick={() => {
                    setGeneratedOtp(null);
                    setView("login");
                  }}
                  disabled={loading}
                >
                  <i className="fa-solid fa-arrow-left"></i> Back
                </button>
              </>
            )}

            {/* OTP verification (for phone login) */}
            {view === "otp" && (
              <>
                <h2>Enter OTP</h2>
                <p className="card-subtext">
                  OTP sent to {otpContext?.phone || phone}
                </p>

                <input
                  className="form-control otp-input"
                  placeholder="Enter 6-digit OTP"
                  value={enteredOtp}
                  onChange={(e) => setEnteredOtp(e.target.value)}
                  disabled={loading}
                  maxLength="6"
                />
                
                {/* Resend OTP option */}
                <div className="text-center mt-3">
                  <small>
                    Didn't receive OTP?{" "}
                    <button 
                      className="btn-link p-0 border-0 bg-transparent text-orange"
                      onClick={startPhoneLogin}
                      disabled={loading}
                    >
                      Resend
                    </button>
                  </small>
                </div>

                <button
                  className="btn btn-orange w-100 mt-4"
                  onClick={verifyPhoneLoginOtp}
                  disabled={loading}
                >
                  {loading ? "Verifying..." : "Verify & Continue"}
                </button>
                <button
                  className="btn-back w-100 mt-3"
                  onClick={() => {
                    setGeneratedOtp(null);
                    setView("phone-login-form");
                  }}
                  disabled={loading}
                >
                  <i className="fa-solid fa-arrow-left"></i> Back
                </button>
              </>
            )}

            {/* Email login form */}
            {view === "email-login-form" && (
              <>
                <h2>Sign in with Email</h2>
                <p className="card-subtext">Enter your email & password</p>

                <label className="mb-2 mt-3">Email</label>
                <input
                  className="form-control email-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />

                <label className="mb-2 mt-3">Password</label>
                <input
                  type="password"
                  className="form-control email-input"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />

                <button
                  className="btn btn-orange w-100 mt-4"
                  onClick={submitEmailLogin}
                  disabled={loading}
                >
                  {loading ? "Logging in..." : "Continue"}
                </button>
                <button
                  className="btn-back w-100 mt-3"
                  onClick={() => {
                    setGeneratedOtp(null);
                    setView("login");
                  }}
                  disabled={loading}
                >
                  <i className="fa-solid fa-arrow-left"></i> Back
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}