import React, { useState, useEffect } from "react";
import axios from "axios";
import API_URL from "./config";

function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [newCode, setNewCode] = useState("");
  const [newDiscount, setNewDiscount] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      const res = await axios.get(`${API_URL}/admin/coupons`);
      setCoupons(res.data.coupons);
    } catch (err) {
      console.error("Failed to fetch coupons");
    }
  };

  const handleAddCoupon = async (e) => {
    e.preventDefault();
    if (!newCode || !newDiscount) return;
    try {
      const formData = new FormData();
      formData.append("code", newCode);
      formData.append("discount", newDiscount);
      await axios.post(`${API_URL}/admin/add_coupon`, formData);
      setNewCode("");
      setNewDiscount("");
      fetchCoupons();
    } catch (err) {
      setError((err.response && err.response.data && err.response.data.error) || "Failed to add coupon");
    }
  };

  const handleDeleteCoupon = async (code) => {
    try {
      const formData = new FormData();
      formData.append("code", code);
      await axios.post(`${API_URL}/admin/delete_coupon`, formData);
      fetchCoupons();
    } catch (err) {
      console.error("Failed to delete coupon");
    }
  };

  return (
    <div className="admin-section">
      <h2>Manage Coupons</h2>
      <form className="coupon-form" onSubmit={handleAddCoupon}>
        <input
          type="text"
          placeholder="Coupon Code"
          value={newCode}
          onChange={(e) => setNewCode(e.target.value)}
        />
        <input
          type="number"
          placeholder="Discount %"
          value={newDiscount}
          onChange={(e) => setNewDiscount(e.target.value)}
        />
        <button type="submit">Add Coupon</button>
      </form>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <div className="coupons-list">
        {coupons.map((coupon) => (
          <div key={coupon.code} className="coupon-card">
            <div className="coupon-info">
              <h3>{coupon.code}</h3>
              <p>{coupon.discount}% Off</p>
            </div>
            <button
              className="delete-btn"
              onClick={() => handleDeleteCoupon(coupon.code)}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AdminCoupons;
