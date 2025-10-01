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
  const [expandedBlogId, setExpandedBlogId] = useState(null);
  const [comments, setComments] = useState({});
  const [newComment, setNewComment] = useState({});
  const [showComments, setShowComments] = useState({});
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

  const toggleContent = (id) => {
    setExpandedBlogId(expandedBlogId === id ? null : id);
  };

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
        // Refresh blogs to update likes count
        const blogsRes = await fetch("http://localhost:8000/blogs/");
        const data = await blogsRes.json();
        setBlogs(data);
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
      try {
        const res = await fetch(`http://localhost:8000/blogs/${blogId}/comments`);
        if (res.ok) {
          const data = await res.json();
          setComments({ ...comments, [blogId]: data });
          setShowComments({ ...showComments, [blogId]: true });
        } else {
          alert("Failed to load comments");
        }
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
        // Update comments count
        const blogsRes = await fetch("http://localhost:8000/blogs/");
        const blogsData = await blogsRes.json();
        setBlogs(blogsData);
      } else {
        alert("Failed to add comment");
      }
    } catch (err) {
      console.error("Error adding comment:", err);
    }
  };

  const handleDeleteComment = async (commentId, blogId) => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`http://localhost:8000/comments/${commentId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (res.ok) {
        // Refresh comments
        const commentsRes = await fetch(`http://localhost:8000/blogs/${blogId}/comments`);
        const data = await commentsRes.json();
        setComments({ ...comments, [blogId]: data });
        // Update comments count
        const blogsRes = await fetch("http://localhost:8000/blogs/");
        const blogsData = await blogsRes.json();
        setBlogs(blogsData);
      } else {
        alert("Failed to delete comment");
      }
    } catch (err) {
      console.error("Error deleting comment:", err);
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
          <div className="blog-grid">
            {blogs.map((blog) => (
              <div key={blog.id} className="blog-card">
                {blog.image_url && <img src={`http://localhost:8000${blog.image_url}`} alt={blog.title} />}
                {blog.video_url && <video src={`http://localhost:8000${blog.video_url}`} controls />}
                <div className="blog-content">
                  <h2>{blog.title}</h2>
                  <p>
                    {expandedBlogId === blog.id ? blog.content : `${blog.content.substring(0, 100)}${blog.content.length > 100 ? '...' : ''}`}
                  </p>
                  <p>Author ID: {blog.user_id}</p>
                  <button onClick={() => toggleContent(blog.id)} className="read-btn">
                    {expandedBlogId === blog.id ? 'Hide' : 'Read'}
                  </button>
                  <div className="blog-actions">
                    <button onClick={() => handleLike(blog.id)} className="like-btn">
                      Like ({blog.likes_count || 0})
                    </button>
                    <button onClick={() => toggleComments(blog.id)} className="comment-btn">
                      Comments ({blog.comments_count || 0})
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
                            <small>User ID: {comment.user_id}</small>
                            {isAuthenticated && comment.user_id === useAuth().user?.id && (
                              <button onClick={() => handleDeleteComment(comment.id, blog.id)}>Delete</button>
                            )}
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
