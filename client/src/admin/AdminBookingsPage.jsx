import React, { useCallback, useEffect, useState } from "react";
import { fetchJson } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

function AdminBookingsPage() {
  const { token } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBookings = useCallback(async () => {
    setError("");
    try {
      const result = await fetchJson("/bookings", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!Array.isArray(result)) {
        throw new Error("The booking response was not in the expected format.");
      }
      setBookings(result);
    } catch (requestError) {
      setError(requestError.message || "Bookings could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  return (
    <section className="admin-page page-wrap">
      <p className="eyebrow">Staff workspace</p>
      <h1>Space bookings.</h1>
      <p className="admin-intro">Review upcoming reservations and the patrons who made them.</p>
      {error && <p className="admin-error" role="alert">{error}</p>}
      {loading ? (
        <p className="admin-state">Loading bookings…</p>
      ) : bookings.length === 0 ? (
        <p className="admin-state">There are no bookings yet.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Space</th>
                <th scope="col">Date</th>
                <th scope="col">Time</th>
                <th scope="col">Patron</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td>{booking.space.name}</td>
                  <td>{new Date(booking.date).toLocaleDateString()}</td>
                  <td>{booking.startTime}–{booking.endTime}</td>
                  <td>
                    <strong>{booking.user.name}</strong>
                    <span>{booking.user.email}</span>
                  </td>
                  <td><span className={`status-pill status-${booking.status.toLowerCase()}`}>{booking.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default AdminBookingsPage;
