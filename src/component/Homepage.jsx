import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext";
import CreateBlog from "./CreateBlog";
import About from "./About";
import Layout from "./Layout";
import { FaThumbsUp, FaComment } from "react-icons/fa";
import "./Homepage.css";

function Home() {
  const [blogs, setBlogs] = useState([]);
  const [error, setError] = useState(null);
  const [currentView, setCurrentView] = useState('home');
  const [comments, setComments] = useState({});
  const [showComments, setShowComments] = useState({});
  const [newComment, setNewComment] = useState({});
  const { logout, isAuthenticated } = useAuth();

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

  const handleLike = async (blogId) => {
    if (!isAuthenticated) {
      alert("Please login to like blogs");
      return;
    }
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`http://localhost:8000/blogs/${blogId}/like`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        // Update the blog's likes_count
        setBlogs(blogs.map(blog => blog.id === blogId ? { ...blog, likes_count: data.likes_count } : blog));
      } else {
        alert("Failed to like blog");
      }
    } catch (err) {
      console.error("Error liking blog:", err);
    }
  };

  const toggleComments = async (blogId) => {
    if (showComments[blogId]) {
      setShowComments({ ...showComments, [blogId]: false });
    } else {
      // Fetch comments
      try {
        const res = await fetch(`http://localhost:8000/blogs/${blogId}/comments`);
        const data = await res.json();
        setComments({ ...comments, [blogId]: data });
        setShowComments({ ...showComments, [blogId]: true });
      } catch (err) {
        console.error("Error fetching comments:", err);
      }
    }
  };

  const handleAddComment = async (blogId) => {
    if (!isAuthenticated) {
      alert("Please login to comment");
      return;
    }
    const token = localStorage.getItem('token');
    const content = newComment[blogId];
    if (!content) return;
    try {
      const res = await fetch(`http://localhost:8000/blogs/${blogId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ content }),
      });
      if (res.ok) {
        setNewComment({ ...newComment, [blogId]: '' });
        // Refresh comments
        const commentsRes = await fetch(`http://localhost:8000/blogs/${blogId}/comments`);
        const data = await commentsRes.json();
        setComments({ ...comments, [blogId]: data });
        // Update comments_count
        setBlogs(blogs.map(blog => blog.id === blogId ? { ...blog, comments_count: data.length } : blog));
      } else {
        alert("Failed to add comment");
      }
    } catch (err) {
      console.error("Error adding comment:", err);
    }
  };

  const renderContent = () => {
    switch (currentView) {
      case 'home':
        if (error) {
          return <p className="error">{error}</p>;
        }
        return blogs.length === 0 ? (
          <p>No blogs available yet. Start by creating one!</p>
        ) : (
          <div className="blog-list">
            {blogs.map((blog) => (
              <div key={blog.id} className="blog-card">
                <div className="blog-content">
                  <h2><Link to={`/blog/${blog.id}`}>{blog.title}</Link></h2>
                  <p>{`${blog.content.substring(0, 100)}${blog.content.length > 100 ? '...' : ''}`}</p>
                  <Link to={`/blog/${blog.id}`} target="_blank" className="read-more-btn">
                    Read More
                  </Link>
                  <p>Author: {blog.author_username}</p>
                  <div className="blog-actions">
                    <button onClick={() => handleLike(blog.id)} className="like-btn">
                      <FaThumbsUp />
                      <span className="sr-only"></span>
                      {blog.likes_count || 0}
                    </button>
                    <button onClick={() => toggleComments(blog.id)} className="comment-btn">
                      <FaComment />
                      <span className="sr-only"></span>
                      {blog.comments_count || 0}
                    </button>
                  </div>
                  {showComments[blog.id] && (
                    <div className="comments-section">
                      {isAuthenticated && (
                        <div className="add-comment">
                          <textarea
                            value={newComment[blog.id] || ''}
                            onChange={(e) => setNewComment({ ...newComment, [blog.id]: e.target.value })}
                            placeholder="Add a comment..."
                          />
                          <button onClick={() => handleAddComment(blog.id)}>Post</button>
                        </div>
                      )}
                      <div className="comments-list">
                        {(comments[blog.id] || []).map((comment) => (
                          <div key={comment.id} className="comment">
                            <p>{comment.content}</p>
                            <small>User: {comment.username}</small>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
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
