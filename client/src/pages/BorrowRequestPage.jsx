import React, { useState } from "react";
import { Link } from "react-router-dom";
import { fetchJson } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useReadingList } from "../context/ReadingListContext.jsx";

function BorrowRequestPage() {
  const { token } = useAuth();
  const { books, removeBook } = useReadingList();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [requestId, setRequestId] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    if (books.length === 0) return;

    setSubmitting(true);
    setError("");
    try {
      const requestedBookIds = books.map((book) => book.id);
      const result = await fetchJson("/borrow-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ bookIds: requestedBookIds }),
      });
      if (!result || typeof result.id !== "string") {
        throw new Error("The borrow request response was not in the expected format.");
      }
      setRequestId(result.id);
      requestedBookIds.forEach(removeBook);
    } catch (requestError) {
      setError(requestError.message || "Your request could not be submitted.");
    } finally {
      setSubmitting(false);
    }
  }

  if (requestId) {
    return (
      <section className="form-page page-wrap">
        <div className="form-panel confirmation-panel">
          <p className="eyebrow">Request received</p>
          <h1>Your books are on their way to the desk.</h1>
          <p className="form-intro">Request reference: <strong>{requestId}</strong></p>
          <Link className="button button-dark" to="/">Back to the catalogue</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="form-page page-wrap">
      <div className="form-panel">
        <p className="eyebrow">Borrowing</p>
        <h1>Request your saved books.</h1>
        <p className="form-intro">
          We’ll send your request to the library desk. You can pick up the books once the team has
          prepared them.
        </p>
        {books.length === 0 ? (
          <div className="form-empty">
            <p>Your reading list is empty.</p>
            <Link className="text-link" to="/">Browse the catalogue</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <ul className="request-book-list">
              {books.map((book) => (
                <li key={book.id}>
                  <span>{book.title}</span>
                  <span>by {book.author}</span>
                </li>
              ))}
            </ul>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button button-dark form-submit" type="submit" disabled={submitting}>
              {submitting ? "Sending request..." : `Request ${books.length} ${books.length === 1 ? "book" : "books"}`}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

export default BorrowRequestPage;
