import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import API_URL from "./config";
import { ReactComponent as Logo } from "./logo.svg";
import "./Auth.css";

function ForgotPassword({ darkMode }) {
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
      await axios.post(`${API_URL}/forgot_password`, formData);
      setMessage("If that email is registered, a new password has been sent to it.");
    } catch (err) {
      if (err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error);
      } else {
        setError("Failed to reset password. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`auth-container ${darkMode ? 'dark' : ''}`}>
      {/* Back Button */}
      <button className="auth-back-btn" onClick={() => navigate('/login')}>
        <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
          <path d="M19 12H5"/>
          <polyline points="12 19 5 12 12 5"/>
        </svg>
        Back to Login
      </button>

      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="auth-brand">
          <div className="auth-logo">
            <Logo />
          </div>
          <span className="auth-brand-name">InsightPDF</span>
        </div>
        <h2>Reset Password</h2>
        <p className="auth-subtitle">Enter your email to receive a new password</p>
        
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
              Sending...
            </>
          ) : (
            "Send New Password"
          )}
        </button>
        
        <div className="auth-link">
          Remember your password? <Link to="/login">Sign In</Link>
        </div>
      </form>
    </div>
  );
}

export default ForgotPassword;
