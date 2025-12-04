import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { ReactComponent as Logo } from "./logo.svg";
import "./Auth.css";

function Register() {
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
      await axios.post("http://localhost:8000/register", formData);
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
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="auth-logo">
          <Logo />
        </div>
        <h2>Create Account</h2>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {error && <div className="auth-error">{error}</div>}
        {message && <div className="auth-success">{message}</div>}
        <button type="submit" disabled={loading}>
          {loading ? "Registering..." : "Register"}
        </button>
        <div className="auth-link">
          Already have an account? <Link to="/">Login</Link>
        </div>
      </form>
    </div>
  );
}

export default Register;

