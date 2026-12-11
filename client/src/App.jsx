import React from "react";
import { Link, Route, Routes } from "react-router-dom";
import AdminBookingsPage from "./admin/AdminBookingsPage.jsx";
import AdminBorrowRequestsPage from "./admin/AdminBorrowRequestsPage.jsx";
import AdminHomePage from "./admin/AdminHomePage.jsx";
import AdminRoute from "./admin/AdminRoute.jsx";
import BorrowRequestPage from "./pages/BorrowRequestPage.jsx";
import BookDetail from "./pages/BookDetail.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import ReadingListPage from "./pages/ReadingListPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import SpaceBookingPage from "./pages/SpaceBookingPage.jsx";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ReadingListProvider } from "./context/ReadingListContext.jsx";

function App() {
  return (
    <AuthProvider>
      <ReadingListProvider>
        <div className="app-shell">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/books/:id" element={<BookDetail />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/reading-list" element={<ReadingListPage />} />
              <Route path="/admin" element={<AdminRoute><AdminHomePage /></AdminRoute>} />
              <Route path="/admin/borrow-requests" element={<AdminRoute><AdminBorrowRequestsPage /></AdminRoute>} />
              <Route path="/admin/bookings" element={<AdminRoute><AdminBookingsPage /></AdminRoute>} />
              <Route
                path="/borrow-requests"
                element={<ProtectedRoute><BorrowRequestPage /></ProtectedRoute>}
              />
              <Route
                path="/space-booking"
                element={<ProtectedRoute><SpaceBookingPage /></ProtectedRoute>}
              />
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
      </ReadingListProvider>
    </AuthProvider>
  );
}

export default App;
