import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { ReactComponent as Logo } from "./logo.svg";
import "./Auth.css";
import API_URL from "./config";

function Register({ darkMode }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setError("Please enter your email.");
      return;
    }
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("email", email);
      await axios.post(${API_URL}/register", formData);
      setMessage(
        "Registration successful! Please check your email for the access token."
      );
    } catch (err) {
      setError("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`auth-container ${darkMode ? 'dark' : ''}`}>
      {/* Back Button */}
      <button className="auth-back-btn" onClick={() => navigate('/')}>
        <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
          <path d="M19 12H5"/>
          <polyline points="12 19 5 12 12 5"/>
        </svg>
        Back to Home
      </button>

      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="auth-brand">
          <div className="auth-logo">
            <Logo />
          </div>
          <span className="auth-brand-name">InsightPDF</span>
        </div>
        <h2>Create Account</h2>
        <p className="auth-subtitle">Get started with your free account today</p>
        
        <div className="auth-input-group">
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        
        {error && <div className="auth-error">{error}</div>}
        {message && <div className="auth-success">{message}</div>}
        
        <button type="submit" className="auth-submit-btn" disabled={loading}>
          {loading ? (
            <>
              <span className="auth-spinner"></span>
              Creating Account...
            </>
          ) : (
            "Create Account"
          )}
        </button>
        
        <div className="auth-divider">
          <span>or</span>
        </div>
        
        <div className="auth-link">
          Already have an account? <Link to="/login">Sign In</Link>
        </div>
      </form>
    </div>
  );
}

export default Register;

