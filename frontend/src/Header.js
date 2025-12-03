import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Header.css";

function Header({ onLogout }) {
  const navigate = useNavigate();

  return (
    <header className="header">
      <nav className="navbar">
        <div className="navbar-left">
          <button className="navbar-back-btn" onClick={() => navigate('/')} title="Back to Upload">↻</button>
          <span>InsightPDF</span>
        </div>
        <div className="navbar-right">
          <Link to="/pricing" className="navbar-settings">Pricing</Link>
          <span className="navbar-user">User</span>
          <Link to="/settings" className="navbar-settings">Settings</Link>
          <span className="navbar-logout" onClick={onLogout}>Logout</span>
        </div>
      </nav>
    </header>
  );
}

export default Header;
