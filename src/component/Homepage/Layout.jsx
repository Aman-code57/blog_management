import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "./AuthContext";
import "./Layout.css";

function Layout({ children }) {
  const { logout, isAuthenticated } = useAuth();

  return (
    <div className="layout-container">
      <nav className="navbar">
        <h1 className="navbar-title">Blog Management</h1>
        <div className="navbar-right">
          {isAuthenticated ? (
            <>
              <Link to="/" className="navbar-link">Homepage</Link>
              <Link to="/profile" className="navbar-link">My Profile</Link>
              <Link to="/create-blog" className="navbar-link">Add Blog</Link>
              <Link to="/about" className="navbar-link">About</Link>
              <button onClick={logout} className="logout-btn">Logout</button>
            </>
          ) : (
            <Link to="/login" className="navbar-link">Login</Link>
          )}
        </div>
      </nav>
      <div className="main-content">
        <main className="content">
          {children}
        </main>
      </div>
    </div>
  );
}

export default Layout;
