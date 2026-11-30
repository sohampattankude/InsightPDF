import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { ReactComponent as Logo } from "./logo.svg";
import "./Auth.css";
import API_URL from "./config";

function Login({ onLogin, darkMode }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !token) {
      setError("Please enter both email and access token.");
      return;
    }
    setError("");
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("email", email);
      formData.append("token", token);
      const response = await axios.post(${API_URL}/login", formData);
      const planType = response.data.plan_type || "free";
      onLogin(email, planType);
    } catch (err) {
      setError("Invalid email or access token.");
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
        <h2>Welcome Back</h2>
        <p className="auth-subtitle">Sign in to continue to your dashboard</p>
        
        <div className="auth-input-group">
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        
        <div className="auth-input-group">
          <label>Access Token</label>
          <input
            type="password"
            placeholder="Enter your access token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
          />
        </div>
        
        {error && <div className="auth-error">{error}</div>}
        
        <button type="submit" className="auth-submit-btn" disabled={loading}>
          {loading ? (
            <>
              <span className="auth-spinner"></span>
              Signing in...
            </>
          ) : (
            "Sign In"
          )}
        </button>
        
        <div className="auth-link">
          <Link to="/forgot-password">Forgot your password?</Link>
        </div>
        
        <div className="auth-divider">
          <span>or</span>
        </div>
        
        <div className="auth-link">
          Don't have an account? <Link to="/register">Create Account</Link>
        </div>
      </form>
    </div>
  );
}

export default Login;

