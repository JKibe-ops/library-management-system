import React, { useState } from "react";
import { Link } from "react-router-dom";
import { fetchJson } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

const spaces = [
  { value: "QUIET_ROOM", label: "Quiet study room" },
  { value: "GROUP_ROOM", label: "Group study room" },
  { value: "STUDY_DESK", label: "Individual study desk" },
];

function getLocalDate() {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
}

function SpaceBookingPage() {
  const { token } = useAuth();
  const [space, setSpace] = useState(spaces[0].value);
  const [date, setDate] = useState(getLocalDate());
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (startTime >= endTime) {
      setError("End time must be later than start time.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await fetchJson("/space-bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ space, date, startTime, endTime }),
      });
      if (
        !result ||
        typeof result.id !== "string" ||
        typeof result.date !== "string" ||
        typeof result.startTime !== "string" ||
        typeof result.endTime !== "string"
      ) {
        throw new Error("The booking response was not in the expected format.");
      }
      setConfirmation(result);
    } catch (requestError) {
      setError(requestError.message || "Your booking could not be submitted.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmation) {
    const selectedSpace = spaces.find((option) => option.value === confirmation.space);
    return (
      <section className="form-page page-wrap">
        <div className="form-panel confirmation-panel">
          <p className="eyebrow">Space reserved</p>
          <h1>Your library time is booked.</h1>
          <dl className="booking-summary">
            <div><dt>Space</dt><dd>{selectedSpace?.label || confirmation.space}</dd></div>
            <div><dt>Date</dt><dd>{confirmation.date.slice(0, 10)}</dd></div>
            <div><dt>Time</dt><dd>{confirmation.startTime}–{confirmation.endTime}</dd></div>
          </dl>
          <Link className="button button-dark" to="/">Back to the catalogue</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="form-page page-wrap">
      <div className="form-panel">
        <p className="eyebrow">Make a little room</p>
        <h1>Book a library space.</h1>
        <p className="form-intro">Choose a spot and a time that works for you.</p>
        <form className="stacked-form" onSubmit={handleSubmit}>
          <label>
            Space
            <select value={space} onChange={(event) => setSpace(event.target.value)} required>
              {spaces.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
          <label>
            Date
            <input
              type="date"
              value={date}
              min={getLocalDate()}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </label>
          <div className="time-fields">
            <label>
              Start time
              <input
                type="time"
                value={startTime}
                onChange={(event) => setStartTime(event.target.value)}
                required
              />
            </label>
            <label>
              End time
              <input
                type="time"
                value={endTime}
                onChange={(event) => setEndTime(event.target.value)}
                required
              />
            </label>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-dark form-submit" type="submit" disabled={submitting}>
            {submitting ? "Reserving..." : "Reserve this space"}
          </button>
        </form>
      </div>
    </section>
  );
}

export default SpaceBookingPage;
