import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Pricing.css";
import { ReactComponent as Logo } from './logo.svg';
import API_URL from "./config";

function Pricing({ userEmail, darkMode }) {
  const navigate = useNavigate();
  const [currentPlan, setCurrentPlan] = useState("free");

  useEffect(() => {
    if (userEmail) {
      fetchUserPlan();
    }
  }, [userEmail]);

  // Apply dark mode class to body
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [darkMode]);

  const fetchUserPlan = async () => {
    try {
      const formData = new FormData();
      formData.append("email", userEmail);
      const res = await axios.post(${API_URL}/get_user_plan", formData);
      setCurrentPlan(res.data.plan);
    } catch (err) {
      console.error("Failed to fetch plan");
    }
  };

  return (
    <div className={`pricing-container ${darkMode ? 'dark' : ''}`}>
      {/* Back Button */}
      <button className="pricing-back-btn" onClick={() => navigate('/')}>
        <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
          <path d="M19 12H5"/>
          <polyline points="12 19 5 12 12 5"/>
        </svg>
        Back to Dashboard
      </button>

      {/* Logo and Brand */}
      <div className="pricing-brand">
        <div className="pricing-logo">
          <Logo />
        </div>
        <span className="pricing-brand-name">InsightPDF</span>
      </div>

      <div className="pricing-header">
        <h2>Simple, Transparent Pricing</h2>
        <p>Choose the plan that's right for you</p>
      </div>
      <div className="pricing-cards">
        <div className="pricing-card">
          <h3>Free</h3>
          <div className="price">₹0<span>/mo</span></div>
          <ul className="features">
            <li>5 Queries per day</li>
            <li>Basic PDF Analysis</li>
            <li>Standard Support</li>
          </ul>
          {currentPlan === "free" ? (
            <button className="pricing-btn outline" disabled>Current Plan</button>
          ) : (
            <button className="pricing-btn outline" disabled>Included</button>
          )}
        </div>
        <div className="pricing-card pro">
          <div className="popular-tag">MOST POPULAR</div>
          <h3>Pro</h3>
          <div className="price">₹500<span>/mo</span></div>
          <ul className="features">
            <li>Unlimited Queries</li>
            <li>Advanced Analysis</li>
            <li>Priority Support</li>
            <li>Early Access to Features</li>
          </ul>
          {currentPlan === "pro" ? (
            <button className="pricing-btn outline" disabled>Current Plan</button>
          ) : (
            <button className="pricing-btn" onClick={() => navigate("/payment")}>Upgrade Now</button>
          )}
        </div>
      </div>
    </div>
  );
}

export default Pricing;
