import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ReactComponent as Logo } from "./logo.svg";
import "./Header.css";

function Header({ onLogout, showBackButton = false, showLoginButton = false, isLoggedIn = false }) {
  const navigate = useNavigate();

  const handleLoginClick = () => {
    navigate('/login');
  };

  return (
    <header className="header">
      <nav className="navbar">
        <div className="navbar-left">
          {showBackButton && (
            <button className="navbar-back-btn" onClick={() => navigate('/')} title="Back to Upload">↻</button>
          )}
          <Logo className="navbar-logo" />
          <span>InsightPDF</span>
          <Link to="/pricing" className="navbar-pricing">Pricing</Link>
        </div>
        <div className="navbar-right">
          {showLoginButton && (
            <button className="navbar-login-btn" onClick={handleLoginClick} title="Login">
              <svg className="login-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
                <polyline points="10 17 15 12 10 7"/>
                <line x1="15" y1="12" x2="3" y2="12"/>
              </svg>
            </button>
          )}
          {isLoggedIn && (
            <button className="navbar-user-btn" onClick={() => navigate('/settings')} title="Account Settings">
              <svg className="user-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="8" r="4"/>
                <path d="M20 21a8 8 0 1 0-16 0"/>
              </svg>
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Header;

