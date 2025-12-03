import React, { useState } from "react";
import "./AdminPanel.css";
import AdminCoupons from "./AdminCoupons";
import Settings from "./Settings"; // Reusing the Settings component

function AdminPanel({ userEmail, onLogout }) {
  const [activeTab, setActiveTab] = useState("settings");

  return (
    <div className="admin-panel-container">
      <div className="admin-sidebar">
        <h2>Admin Panel</h2>
        <button
          className={activeTab === "settings" ? "active" : ""}
          onClick={() => setActiveTab("settings")}
        >
          Settings
        </button>
        <button
          className={activeTab === "coupons" ? "active" : ""}
          onClick={() => setActiveTab("coupons")}
        >
          Coupons
        </button>
        <button className="logout-btn" onClick={onLogout}>
          Logout
        </button>
      </div>
      <div className="admin-content">
        {activeTab === "settings" && (
          <div className="admin-section">
            <Settings userEmail={userEmail} />
          </div>
        )}
        {activeTab === "coupons" && <AdminCoupons />}
      </div>
    </div>
  );
}

export default AdminPanel;
