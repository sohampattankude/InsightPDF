import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { ReactComponent as Logo } from "./logo.svg";
import "./Auth.css";

function Login({ onLogin }) {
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
      const response = await axios.post("http://localhost:8000/login", formData);
      const planType = response.data.plan_type || "free";
      onLogin(email, planType);
    } catch (err) {
      setError("Invalid email or access token.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="auth-logo">
          <Logo />
        </div>
        <h2>Login to InsightPDF</h2>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Access Token"
          value={token}
          onChange={(e) => setToken(e.target.value)}
        />
        {error && <div className="auth-error">{error}</div>}
        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
        <div className="auth-link">
          <Link to="/forgot-password">Forgot Password?</Link>
        </div>
        <div className="auth-link">
          Don't have an account? <Link to="/register">Register</Link>
        </div>
      </form>
    </div>
  );
}

export default Login;

