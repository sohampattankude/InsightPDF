import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "./ForgotPassword.css";

function ForgotPassword() {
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
      await axios.post("http://localhost:8000/forgot_password", formData);
      setMessage("A new access token has been sent to your email.");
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
    <div className="forgot-password-container">
      <form className="forgot-password-form" onSubmit={handleSubmit}>
        <h2>Forgot Password</h2>
        <p>Enter your email to receive a new access token.</p>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {error && <div className="forgot-password-error">{error}</div>}
        {message && <div className="forgot-password-success">{message}</div>}
        <button type="submit" disabled={loading}>
          {loading ? "Sending..." : "Reset Password"}
        </button>
        <div className="forgot-password-link">
          <Link to="/">Back to Login</Link>
        </div>
      </form>
    </div>
  );
}

export default ForgotPassword;
