import React from "react";
import { Link, Route, Routes } from "react-router-dom";
import BookDetail from "./pages/BookDetail.jsx";
import HomePage from "./pages/HomePage.jsx";

function App() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" to="/" aria-label="Open Shelf home">
            <span className="brand-mark" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span>open shelf</span>
          </Link>
          <span className="header-note">Your neighborhood library</span>
        </div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route
            path="*"
            element={
              <section className="not-found page-wrap">
                <p className="eyebrow">A little off the shelf</p>
                <h1>We couldn’t find that page.</h1>
                <Link className="text-link" to="/">Back to the catalogue</Link>
              </section>
            }
          />
        </Routes>
      </main>
      <footer className="site-footer">
        <div className="footer-inner">
          <span>Open Shelf Library</span>
          <span>Good books, good company.</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
