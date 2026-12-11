import React from "react";
import { useEffect, useState } from "react";
import { fetchJson } from "../api.js";
import BookCard from "./BookCard.jsx";

function LoadingGrid() {
  return (
    <div className="book-grid" aria-label="Loading books" aria-busy="true">
      {Array.from({ length: 8 }, (_, index) => (
        <div className="book-skeleton" key={index}>
          <div className="skeleton-cover" />
          <div className="skeleton-line skeleton-title" />
          <div className="skeleton-line skeleton-author" />
          <div className="skeleton-line skeleton-genre" />
        </div>
      ))}
    </div>
  );
}

function BookGrid({ genreId, search, sortBy }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requestNumber, setRequestNumber] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ limit: "100" });
    if (genreId) params.set("genreId", genreId);
    if (search) params.set("search", search);

    async function loadBooks() {
      setLoading(true);
      setError("");
      try {
        const result = await fetchJson(`/books?${params.toString()}`, { signal: controller.signal });
        if (!result || !Array.isArray(result.data)) {
          throw new Error("The catalogue response was not in the expected format.");
        }
        setBooks(result.data);
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          setError(requestError.message || "Books could not be loaded.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadBooks();
    return () => controller.abort();
  }, [genreId, requestNumber, search]);

  if (loading) return <LoadingGrid />;

  if (error) {
    return (
      <div className="state-panel error-panel" role="alert">
        <span className="state-icon">!</span>
        <h3>We couldn’t load the books.</h3>
        <p>{error}</p>
        <button type="button" className="button button-dark" onClick={() => setRequestNumber((number) => number + 1)}>
          Try again
        </button>
      </div>
    );
  }

  const sortedBooks = [...books].sort((a, b) =>
    (a[sortBy] || "").localeCompare(b[sortBy] || "", undefined, { sensitivity: "base" }),
  );

  if (sortedBooks.length === 0) {
    return (
      <div className="state-panel empty-panel">
        <span className="state-icon empty-icon">⌕</span>
        <h3>No books found just yet.</h3>
        <p>Try another search or choose a different genre.</p>
      </div>
    );
  }

  return (
    <>
      <p className="results-count" aria-live="polite">
        {sortedBooks.length} {sortedBooks.length === 1 ? "book" : "books"} to explore
      </p>
      <div className="book-grid">
        {sortedBooks.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    </>
  );
}

export default BookGrid;
