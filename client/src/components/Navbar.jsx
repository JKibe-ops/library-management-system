import React from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useReadingList } from "../context/ReadingListContext.jsx";

function Navbar() {
  const { count } = useReadingList();
  const { token, user, signOut } = useAuth();

  return (
    <header className="site-header">
      <div className="header-inner navbar-inner">
        <Link className="brand" to="/" aria-label="Open Shelf home">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span>open shelf</span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/" end>Catalogue</NavLink>
          <NavLink to="/reading-list" className="reading-list-nav">
            Reading list <span className="reading-list-count" aria-label={`${count} books`}>{count}</span>
          </NavLink>
          <NavLink to="/space-booking">Book a space</NavLink>
          {user?.role === "LIBRARIAN" && <NavLink to="/admin">Staff</NavLink>}
        </nav>
        <div className="account-nav">
          {token ? (
            <>
              <span className="account-name">{user?.name || user?.email}</span>
              <button className="nav-signout" type="button" onClick={signOut}>Sign out</button>
            </>
          ) : (
            <>
              <Link to="/login">Sign in</Link>
              <Link className="nav-register" to="/register">Create account</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
