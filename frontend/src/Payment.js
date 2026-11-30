import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Payment.css";
import API_URL from "./config";

function Payment({ userEmail, onUpgrade }) {
  const [couponCode, setCouponCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handlePayment = async (e) => {
    e.preventDefault();
    if (!couponCode) {
      setError("Please enter a coupon code to subscribe.");
      return;
    }
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("email", userEmail);
      formData.append("coupon_code", couponCode);
      await axios.post(${API_URL}/upgrade_plan", formData);
      setSuccess("Upgrade successful! Redirecting...");
      if (onUpgrade) onUpgrade();
      setTimeout(() => {
        navigate("/");
      }, 2000);
    } catch (err) {
      if (err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error);
      } else {
        setError("Upgrade failed. Invalid coupon.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="payment-container">
      <form className="payment-form" onSubmit={handlePayment}>
        <h2>Secure Payment</h2>
        <div className="form-group">
          <label>Card Number (Mock)</label>
          <input type="text" placeholder="XXXX XXXX XXXX XXXX" disabled />
        </div>
        <div className="form-group">
          <label>Expiry Date (Mock)</label>
          <input type="text" placeholder="MM/YY" disabled />
        </div>
        <div className="form-group">
          <label>CVV (Mock)</label>
          <input type="text" placeholder="123" disabled />
        </div>
        <div className="form-group">
          <label>Coupon Code (Required)</label>
          <input
            type="text"
            placeholder="Enter Coupon Code"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value)}
          />
        </div>
        {error && <div className="payment-error">{error}</div>}
        {success && <div className="payment-success">{success}</div>}
        <button type="submit" className="payment-btn" disabled={loading}>
          {loading ? "Processing..." : "Pay ₹500 & Upgrade"}
        </button>
      </form>
    </div>
  );
}

export default Payment;
