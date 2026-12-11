import React from "react";
import { Link } from "react-router-dom";

const coverStyles = [
  "cover-sage",
  "cover-rust",
  "cover-lilac",
  "cover-blue",
  "cover-rose",
  "cover-ochre",
];

function BookCard({ book }) {
  const coverStyle = coverStyles[book.title.length % coverStyles.length];

  return (
    <article className="book-card">
      <Link className="book-card-link" to={`/books/${encodeURIComponent(book.id)}`}>
        <div className={`book-cover ${coverStyle}`} aria-hidden="true">
          <span className="cover-topline">{book.genre?.name || "Open Shelf"}</span>
          <span className="cover-title">{book.title}</span>
          <span className="cover-rule" />
          <span className="cover-author">{book.author}</span>
          <span className="cover-orbit" />
        </div>
        <div className="book-card-info">
          <div className="book-card-heading">
            <h3>{book.title}</h3>
            {book.publicationYear && <span className="book-year">{book.publicationYear}</span>}
          </div>
          <p className="book-author">by {book.author}</p>
          <span className="genre-pill">{book.genre?.name || "Uncategorized"}</span>
        </div>
      </Link>
    </article>
  );
}

export default BookCard;
