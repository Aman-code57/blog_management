import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext";
import CreateBlog from "./CreateBlog";
import About from "./About";
import Layout from "./Layout";
import "./Homepage.css";

function Home() {
  const [blogs, setBlogs] = useState([]);
  const [error, setError] = useState(null);
  const [currentView, setCurrentView] = useState('home');
  const { logout } = useAuth();

  useEffect(() => {
    if (currentView === 'home') {
      fetch("http://localhost:8000/blogs/")
        .then((res) => {
          if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
          }
          return res.json();
        })
        .then((data) => {
          setBlogs(data);
          setError(null);
        })
        .catch((err) => {
          console.error("Error fetching blogs:", err);
          setError("Failed to load blogs. Please check if the backend is running.");
        });
    }
  }, [currentView]);

  const renderContent = () => {
    switch (currentView) {
      case 'home':
        if (error) {
          return <p className="error">{error}</p>;
        }
        return blogs.length === 0 ? (
          <p>No blogs available yet. Start by creating one!</p>
        ) : (
          <div className="blog-grid">
            {blogs.map((blog) => (
              <div key={blog.id} className="blog-card">
                {blog.image_url && <img src={`http://localhost:8000${blog.image_url}`} alt={blog.title} />}
                {blog.video_url && <video src={`http://localhost:8000${blog.video_url}`} controls />}
                <div className="blog-content">
                  <h2>{blog.title}</h2>
                  <p>{blog.content}</p>
                  <p>Author ID: {blog.user_id}</p>
                </div>
              </div>
            ))}
          </div>
        );
      case 'add':
        return <CreateBlog />;
      case 'about':
        return <About />;
      default:
        return null;
    }
  };

  return (
    <Layout>
      {renderContent()}
    </Layout>
  );
}

export default Home;
