import React from "react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchJson } from "../api.js";
import { useReadingList } from "../context/ReadingListContext.jsx";

function BookDetail() {
  const { id } = useParams();
  const { books, addBook, removeBook } = useReadingList();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    fetchJson(`/books/${encodeURIComponent(id)}`, { signal: controller.signal })
      .then((result) => {
        if (!result || typeof result !== "object" || typeof result.title !== "string") {
          throw new Error("The book response was not in the expected format.");
        }
        setBook(result);
      })
      .catch((requestError) => {
        if (requestError.name !== "AbortError") {
          setError(requestError.message || "Book details could not be loaded.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <section className="detail-state page-wrap" aria-busy="true">
        <div className="detail-skeleton-cover" />
        <div className="detail-skeleton-copy">
          <div className="skeleton-line skeleton-genre" />
          <div className="skeleton-line skeleton-detail-title" />
          <div className="skeleton-line skeleton-author" />
          <div className="skeleton-line skeleton-detail-text" />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="detail-state detail-message page-wrap" role="alert">
        <p className="eyebrow">Book unavailable</p>
        <h1>We couldn’t find this book.</h1>
        <p>{error}</p>
        <Link className="button button-dark" to="/">Back to the catalogue</Link>
      </section>
    );
  }

  const isSaved = books.some((savedBook) => savedBook.id === book.id);

  return (
    <div className="page-wrap detail-page">
      <Link className="back-link" to="/">
        <span aria-hidden="true">←</span> Back to the collection
      </Link>
      <article className="detail-layout">
        <div className="detail-cover-wrap">
          <div className="detail-cover-shadow" />
          <div className={`book-cover detail-cover cover-${book.title.length % 6}`}>
            <span className="cover-topline">{book.genre?.name || "Open Shelf"}</span>
            <span className="cover-title">{book.title}</span>
            <span className="cover-rule" />
            <span className="cover-author">{book.author}</span>
            <span className="cover-orbit" />
          </div>
        </div>
        <div className="detail-copy">
          <p className="eyebrow">{book.genre?.name || "From the collection"}</p>
          <h1>{book.title}</h1>
          <p className="detail-author">by {book.author}</p>
          <p className="detail-description">
            Discover this title from our collection. Publication details and the number of copies
            held by the library are listed below.
          </p>
          <dl className="book-facts">
            <div>
              <dt>Genre</dt>
              <dd>{book.genre?.name || "Not specified"}</dd>
            </div>
            <div>
              <dt>Published</dt>
              <dd>{book.publicationYear || "Not specified"}</dd>
            </div>
            <div>
              <dt>ISBN</dt>
              <dd>{book.isbn}</dd>
            </div>
            <div>
              <dt>Copies in library</dt>
              <dd>{book.totalCopies}</dd>
            </div>
          </dl>
          <div className="detail-actions">
            <button
              type="button"
              className="button button-outline"
              onClick={() => (isSaved ? removeBook(book.id) : addBook(book))}
              aria-pressed={isSaved}
            >
              {isSaved ? "Saved to reading list" : "Add to reading list"}
            </button>
            <Link className="button button-dark detail-return" to="/">Explore more books <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      </article>
    </div>
  );
}

export default BookDetail;
