import React from "react";
import { useCallback, useEffect, useState } from "react";
import BookGrid from "../components/BookGrid.jsx";
import SearchBar from "../components/SearchBar.jsx";
import { fetchJson } from "../api.js";

function HomePage() {
  const [genreId, setGenreId] = useState("");
  const [search, setSearch] = useState("");
  const [genres, setGenres] = useState([]);
  const [genresLoading, setGenresLoading] = useState(true);
  const [genresError, setGenresError] = useState("");
  const [sortBy, setSortBy] = useState("title");
  const [genresAttempt, setGenresAttempt] = useState(0);

  const loadGenres = useCallback(async (signal) => {
    setGenresLoading(true);
    setGenresError("");
    try {
      const result = await fetchJson("/genres", { signal });
      if (!Array.isArray(result)) {
        throw new Error("The genre response was not in the expected format.");
      }
      setGenres(result);
    } catch (error) {
      if (error.name !== "AbortError") {
        setGenresError(error.message || "Genres could not be loaded.");
      }
    } finally {
      if (!signal.aborted) {
        setGenresLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadGenres(controller.signal);
    return () => controller.abort();
  }, [genresAttempt, loadGenres]);

  return (
    <div className="page-wrap home-page">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">A world between the covers</p>
          <h1>Find your next<br /><em>favorite</em> read.</h1>
          <p className="hero-description">
            Take your time, follow a thread, and see where a good book takes you.
          </p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="sun-disc" />
          <div className="hero-book hero-book-back" />
          <div className="hero-book hero-book-front">
            <span>STORIES<br />TO KEEP</span>
            <i />
          </div>
          <div className="hero-spark spark-one">✳</div>
          <div className="hero-spark spark-two">✳</div>
          <div className="hero-ground" />
        </div>
      </section>

      <section className="catalogue" aria-labelledby="catalogue-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">The collection</p>
            <h2 id="catalogue-heading">Books to browse</h2>
          </div>
          <span className="section-aside">A good place to begin</span>
        </div>

        <div className="catalogue-tools">
          <SearchBar onSearch={setSearch} />
          <label className="select-control">
            <span className="visually-hidden">Filter by genre</span>
            <select
              value={genreId}
              onChange={(event) => setGenreId(event.target.value)}
              disabled={genresLoading || Boolean(genresError)}
            >
              <option value="">All genres</option>
              {genres.map((genre) => (
                <option key={genre.id} value={genre.id}>{genre.name}</option>
              ))}
            </select>
            <span className="select-chevron" aria-hidden="true">⌄</span>
          </label>
          <label className="select-control sort-control">
            <span className="visually-hidden">Sort books by</span>
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
              <option value="title">Title A–Z</option>
              <option value="author">Author A–Z</option>
            </select>
            <span className="select-chevron" aria-hidden="true">⌄</span>
          </label>
        </div>

        {genresError && (
          <div className="inline-error" role="alert">
            <span>Genre filters are unavailable: {genresError}</span>
            <button type="button" className="text-button" onClick={() => setGenresAttempt((attempt) => attempt + 1)}>
              Try again
            </button>
          </div>
        )}

        <BookGrid genreId={genreId} search={search} sortBy={sortBy} />
      </section>
    </div>
  );
}

export default HomePage;
