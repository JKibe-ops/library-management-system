import React from "react";
import { Link } from "react-router-dom";

function AdminHomePage() {
  return (
    <section className="admin-page page-wrap">
      <p className="eyebrow">Staff workspace</p>
      <h1>Library operations.</h1>
      <p className="admin-intro">Review patron requests and upcoming space reservations.</p>
      <div className="admin-links">
        <Link className="admin-link-card" to="/admin/borrow-requests">
          <span className="eyebrow">Borrowing</span>
          <strong>Manage borrow requests</strong>
          <span>Review requests, approve or decline them, and record returns.</span>
        </Link>
        <Link className="admin-link-card" to="/admin/bookings">
          <span className="eyebrow">Spaces</span>
          <strong>View space bookings</strong>
          <span>See reservation times, spaces, and patron contact details.</span>
        </Link>
      </div>
    </section>
  );
}

export default AdminHomePage;
