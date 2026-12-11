import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function AdminRoute({ children }) {
  const { token, user } = useAuth();
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (user?.role !== "LIBRARIAN") {
    return (
      <section className="admin-page page-wrap">
        <p className="eyebrow">Staff access required</p>
        <h1>This area is for library staff.</h1>
        <p className="admin-intro">Sign in with a librarian account to continue.</p>
      </section>
    );
  }

  return children;
}

export default AdminRoute;
