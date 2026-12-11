import React from "react";
import { useEffect, useState } from "react";

function SearchBar({ onSearch }) {
  const [value, setValue] = useState("");

  useEffect(() => {
    const timeoutId = window.setTimeout(() => onSearch(value.trim()), 300);
    return () => window.clearTimeout(timeoutId);
  }, [onSearch, value]);

  return (
    <label className="search-control">
      <span className="visually-hidden">Search by title or author</span>
      <svg className="search-icon" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 4.2 4.2" />
      </svg>
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search title or author..."
        autoComplete="off"
      />
      {value && (
        <button
          type="button"
          className="clear-search"
          onClick={() => setValue("")}
          aria-label="Clear search"
        >
          ×
        </button>
      )}
    </label>
  );
}

export default SearchBar;
