import React, { useCallback, useEffect, useState } from "react";
import { fetchJson } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

const nextStatuses = {
  PENDING: ["APPROVED", "REJECTED"],
  APPROVED: ["BORROWED", "REJECTED"],
  BORROWED: ["RETURNED"],
  REJECTED: [],
  RETURNED: [],
};

function formatDate(value) {
  return new Date(value).toLocaleDateString();
}

function AdminBorrowRequestsPage() {
  const { token } = useAuth();
  const [requests, setRequests] = useState([]);
  const [selectedStatuses, setSelectedStatuses] = useState({});
  const [returnDates, setReturnDates] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");

  const loadRequests = useCallback(async () => {
    setError("");
    try {
      const result = await fetchJson("/borrow-requests", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!Array.isArray(result)) {
        throw new Error("The borrow-request response was not in the expected format.");
      }
      setRequests(result);
    } catch (requestError) {
      setError(requestError.message || "Borrow requests could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  async function updateStatus(request) {
    const status = selectedStatuses[request.id];
    if (!status || !nextStatuses[request.status]?.includes(status)) {
      setError("Choose a valid next status before saving.");
      return;
    }

    setError("");
    setSavingId(request.id);
    try {
      const returnDate = returnDates[request.id];
      const result = await fetchJson(`/borrow-requests/${encodeURIComponent(request.id)}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status,
          ...(status === "RETURNED" && returnDate ? { returnDate } : {}),
        }),
      });
      setRequests((current) => current.map((item) => item.id === result.id ? result : item));
      setSelectedStatuses((current) => ({ ...current, [request.id]: "" }));
      setReturnDates((current) => ({ ...current, [request.id]: "" }));
    } catch (requestError) {
      setError(requestError.message || "The borrow request could not be updated.");
    } finally {
      setSavingId("");
    }
  }

  return (
    <section className="admin-page page-wrap">
      <p className="eyebrow">Staff workspace</p>
      <h1>Borrow requests.</h1>
      <p className="admin-intro">Approve requests, track loans, and calculate any late-return fine.</p>
      {error && <p className="admin-error" role="alert">{error}</p>}
      {loading ? (
        <p className="admin-state">Loading borrow requests…</p>
      ) : requests.length === 0 ? (
        <p className="admin-state">There are no borrow requests yet.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Patron</th>
                <th scope="col">Books</th>
                <th scope="col">Status</th>
                <th scope="col">Due</th>
                <th scope="col">Fine</th>
                <th scope="col">Update</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => {
                const options = nextStatuses[request.status] || [];
                return (
                  <tr key={request.id}>
                    <td>
                      <strong>{request.user.name}</strong>
                      <span>{request.user.email}</span>
                    </td>
                    <td>
                      {request.items.map(({ book }) => (
                        <span key={book.id}>{book.title} — {book.author}</span>
                      ))}
                    </td>
                    <td><span className={`status-pill status-${request.status.toLowerCase()}`}>{request.status}</span></td>
                    <td>{formatDate(request.dueDate)}</td>
                    <td>{Number(request.fineAmount).toFixed(2)}</td>
                    <td>
                      {options.length > 0 ? (
                        <div className="admin-row-actions">
                          <label className="visually-hidden" htmlFor={`status-${request.id}`}>Next status</label>
                          <select
                            id={`status-${request.id}`}
                            value={selectedStatuses[request.id] || ""}
                            onChange={(event) => setSelectedStatuses((current) => ({
                              ...current,
                              [request.id]: event.target.value,
                            }))}
                          >
                            <option value="">Choose status</option>
                            {options.map((status) => <option key={status} value={status}>{status}</option>)}
                          </select>
                          {selectedStatuses[request.id] === "RETURNED" && (
                            <label>
                              Return date
                              <input
                                type="date"
                                value={returnDates[request.id] || ""}
                                onChange={(event) => setReturnDates((current) => ({
                                  ...current,
                                  [request.id]: event.target.value,
                                }))}
                              />
                            </label>
                          )}
                          <button
                            className="button button-dark"
                            type="button"
                            onClick={() => updateStatus(request)}
                            disabled={savingId === request.id || !selectedStatuses[request.id]}
                          >
                            {savingId === request.id ? "Saving…" : "Save"}
                          </button>
                        </div>
                      ) : <span>Complete</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default AdminBorrowRequestsPage;
