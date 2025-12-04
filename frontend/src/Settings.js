import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { ReactComponent as Logo } from "./logo.svg";
import "./Settings.css";

function Settings({ userEmail, onClose, onLogout, darkMode }) {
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
    <div className={`settings-container ${darkMode ? 'dark' : ''}`}>
      {/* Back Button */}
      <button className="settings-back-btn" onClick={() => navigate('/')}>
        <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
          <path d="M19 12H5"/>
          <polyline points="12 19 5 12 12 5"/>
        </svg>
        Back to Dashboard
      </button>

      <form className="settings-form" onSubmit={handleUpdate}>
        <div className="settings-brand">
          <div className="settings-logo">
            <Logo />
          </div>
          <span className="settings-brand-name">InsightPDF</span>
        </div>
        
        <h2>Account Settings</h2>
        <p className="settings-subtitle">Manage your account preferences</p>
        
        <div className="settings-info">
          <div className="settings-info-label">Signed in as</div>
          <div className="settings-info-email">{userEmail}</div>
        </div>
        
        <div className="settings-input-group">
          <label>Current Password</label>
          <input
            type="password"
            placeholder="Enter current access token"
            value={currentToken}
            onChange={(e) => setCurrentToken(e.target.value)}
          />
        </div>
        
        <div className="settings-input-group">
          <label>New Password</label>
          <input
            type="password"
            placeholder="Enter new access token"
            value={newToken}
            onChange={(e) => setNewToken(e.target.value)}
          />
        </div>
        
        {error && <div className="settings-error">{error}</div>}
        {message && <div className="settings-success">{message}</div>}
        
        <button type="submit" className="settings-submit-btn" disabled={loading}>
          {loading ? (
            <>
              <span className="settings-spinner"></span>
              Updating...
            </>
          ) : (
            "Update Password"
          )}
        </button>
        
        <div className="settings-divider">
          <span>or</span>
        </div>
        
        <button 
          type="button" 
          className="settings-logout-btn"
          onClick={() => {
            if (onLogout) onLogout();
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          Logout
        </button>
      </form>
    </div>
  );
}

export default Settings;
