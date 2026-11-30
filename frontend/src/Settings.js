import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { ReactComponent as Logo } from "./logo.svg";
import "./Settings.css";
import API_URL from "./config";

function Settings({ userEmail, onClose, onLogout, darkMode, onToggleTheme }) {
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
      await axios.post(${API_URL}/update_token", formData);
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

        {/* Theme Toggle Section */}
        <div className="settings-section">
          <div className="settings-section-title">Appearance</div>
          <div className="settings-theme-toggle">
            <div className="theme-toggle-info">
              <span className="theme-toggle-label">Theme</span>
              <span className="theme-toggle-desc">{darkMode ? 'Dark mode is on' : 'Light mode is on'}</span>
            </div>
            <button 
              type="button" 
              className={`theme-switch ${darkMode ? 'dark' : ''}`}
              onClick={onToggleTheme}
            >
              <span className="theme-switch-slider">
                {darkMode ? (
                  <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
                    <circle cx="12" cy="12" r="5"/>
                    <line x1="12" y1="1" x2="12" y2="3"/>
                    <line x1="12" y1="21" x2="12" y2="23"/>
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                    <line x1="1" y1="12" x2="3" y2="12"/>
                    <line x1="21" y1="12" x2="23" y2="12"/>
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                  </svg>
                )}
              </span>
            </button>
          </div>
        </div>

        <div className="settings-section">
          <div className="settings-section-title">Security</div>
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
