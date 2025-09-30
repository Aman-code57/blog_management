import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext";
import "./Layout.css";

function Layout({ children }) {
  const { logout } = useAuth();

  return (
    <div className="layout-container">
      <nav className="navbar">
        <h1 className="navbar-title">Blog Management</h1>
        <div className="navbar-right">
          <Link to="/profile" className="navbar-link">My Profile</Link>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </nav>
      <div className="main-content">
        <aside className="sidebar">
          <ul>
            <li>
              <Link to="/" className="sidebar-link">Homepage</Link>
            </li>
            <li>
              <Link to="/create-blog" className="sidebar-link">Add Blog</Link>
            </li>
            <li>
              <Link to="/about" className="sidebar-link">About</Link>
            </li>
          </ul>
        </aside>
        <main className="content">
          {children}
        </main>
      </div>
    </div>
  );
}

export default Layout;
