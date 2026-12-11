import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useReadingList } from "../context/ReadingListContext.jsx";

function ReadingListPage() {
  const { token } = useAuth();
  const { books, count, removeBook, clearList, syncError } = useReadingList();

  return (
    <section className="page-wrap list-page">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Saved for later</p>
          <h1 className="page-title">Your reading list</h1>
        </div>
        {count > 0 && (
          <button type="button" className="text-button clear-list-button" onClick={clearList}>
            Clear list
          </button>
        )}
      </div>
      {syncError && <p className="form-error list-sync-error" role="alert">{syncError}</p>}

      {count === 0 ? (
        <div className="state-panel empty-panel">
          <span className="state-icon empty-icon" aria-hidden="true">⌕</span>
          <h2>Your list is waiting for a story.</h2>
          <p>Save books from the catalogue and they’ll be gathered here.</p>
          <Link className="button button-dark" to="/">Browse the catalogue</Link>
        </div>
      ) : (
        <>
          <p className="list-count" aria-live="polite">
            {count} {count === 1 ? "book" : "books"} {token ? "saved to your account" : "saved in this browser"}
          </p>
          <div className="saved-books">
            {books.map((book) => (
              <article className="saved-book" key={book.id}>
                <div className="saved-book-cover" aria-hidden="true">
                  <span>{book.title}</span>
                </div>
                <div className="saved-book-copy">
                  <h2><Link to={`/books/${encodeURIComponent(book.id)}`}>{book.title}</Link></h2>
                  <p>by {book.author}</p>
                  <span className="genre-pill">{book.genre?.name || "Uncategorized"}</span>
                </div>
                <button
                  type="button"
                  className="text-button remove-book-button"
                  onClick={() => removeBook(book.id)}
                  aria-label={`Remove ${book.title} from reading list`}
                >
                  Remove
                </button>
              </article>
            ))}
          </div>
          <div className="list-actions">
            <Link className="button button-outline" to="/">Keep browsing</Link>
            <Link className="button button-dark" to="/borrow-requests">Request these books</Link>
          </div>
        </>
      )}
    </section>
  );
}

export default ReadingListPage;
