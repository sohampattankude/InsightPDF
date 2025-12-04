import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Settings.css";

function Settings({ userEmail, onClose, onLogout }) {
  const navigate = useNavigate();
  const [currentToken, setCurrentToken] = useState("");
  const [newToken, setNewToken] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!currentToken || !newToken) {
      setError("Please enter both current and new passwords.");
      return;
    }
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("email", userEmail);
      formData.append("current_token", currentToken);
      formData.append("new_token", newToken);
      await axios.post("http://localhost:8000/update_token", formData);
      setMessage("Password updated successfully.");
      setCurrentToken("");
      setNewToken("");
    } catch (err) {
      if (err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error);
      } else {
        setError("Failed to update password.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="settings-container">
      <form className="settings-form" onSubmit={handleUpdate}>
        <h2>Account Settings</h2>
        <div className="settings-info">
          <strong>Email:</strong> {userEmail}
        </div>
        <input
          type="text"
          placeholder="Current Password (Access Token)"
          value={currentToken}
          onChange={(e) => setCurrentToken(e.target.value)}
        />
        <input
          type="text"
          placeholder="New Password (Access Token)"
          value={newToken}
          onChange={(e) => setNewToken(e.target.value)}
        />
        {error && <div className="settings-error">{error}</div>}
        {message && <div className="settings-success">{message}</div>}
        <button type="submit" disabled={loading}>
          {loading ? "Updating..." : "Update Password"}
        </button>
        <div className="settings-back">
          {onClose ? (
            <button type="button" onClick={onClose} style={{ background: 'transparent', color: '#000', border: '1px solid #ccc', marginTop: 10 }}>Close</button>
          ) : (
            <Link to="/">Back to Dashboard</Link>
          )}
        </div>
        <button 
          type="button" 
          className="settings-logout-btn"
          onClick={() => {
            if (onLogout) onLogout();
          }}
        >
          Logout
        </button>
      </form>
    </div>
  );
}

export default Settings;
