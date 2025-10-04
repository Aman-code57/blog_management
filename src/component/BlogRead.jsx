import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../AuthContext";
import Layout from "./Layout";
import { FaThumbsUp, FaComment } from "react-icons/fa";
import "./BlogRead.css";

function BlogRead() {
  const { blogId } = useParams();
  const [blog, setBlog] = useState(null);
  const [error, setError] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    fetch(`http://localhost:8000/blogs/${blogId}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        setBlog(data);
        setError(null);
      })
      .catch((err) => {
        console.error("Error fetching blog:", err);
        setError("Failed to load blog. Please check if the backend is running.");
      });

    // Fetch comments
    fetch(`http://localhost:8000/blogs/${blogId}/comments`)
      .then((res) => res.json())
      .then((data) => setComments(data))
      .catch((err) => console.error("Error fetching comments:", err));
  }, [blogId]);

  const handleLike = async () => {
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
        // Refresh blog to update likes count
        const blogRes = await fetch(`http://localhost:8000/blogs/${blogId}`);
        const data = await blogRes.json();
        setBlog(data);
      } else {
        alert("Failed to like blog");
      }
    } catch (err) {
      console.error("Error liking blog:", err);
    }
  };

  const handleAddComment = async () => {
    if (!isAuthenticated) {
      alert("Please login to comment");
      return;
    }
    const token = localStorage.getItem('token');
    if (!newComment) return;
    try {
      const res = await fetch(`http://localhost:8000/blogs/${blogId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ content: newComment }),
      });
      if (res.ok) {
        setNewComment('');
        // Refresh comments
        const commentsRes = await fetch(`http://localhost:8000/blogs/${blogId}/comments`);
        const data = await commentsRes.json();
        setComments(data);
        // Refresh blog for comments count
        const blogRes = await fetch(`http://localhost:8000/blogs/${blogId}`);
        const blogData = await blogRes.json();
        setBlog(blogData);
      } else {
        alert("Failed to add comment");
      }
    } catch (err) {
      console.error("Error adding comment:", err);
    }
  };

  const handleDeleteComment = async (commentId) => {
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
        setComments(data);
        // Refresh blog for comments count
        const blogRes = await fetch(`http://localhost:8000/blogs/${blogId}`);
        const blogData = await blogRes.json();
        setBlog(blogData);
      } else {
        alert("Failed to delete comment");
      }
    } catch (err) {
      console.error("Error deleting comment:", err);
    }
  };

  if (error) {
    return (
      <Layout>
        <p className="error">{error}</p>
      </Layout>
    );
  }

  if (!blog) {
    return (
      <Layout>
        <p>Loading...</p>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="blog-read-container">
        <h1>{blog.title}</h1>
        {blog.image_url && <img src={`http://localhost:8000${blog.image_url}`} alt={blog.title} />}
        {blog.video_url && <video src={`http://localhost:8000${blog.video_url}`} controls />}
        <div className="blog-content">
          <p>{blog.content}</p>
          <p>Author: {blog.author_username}</p>
          <div className="blog-actions">
            <button onClick={handleLike} className="like-btn">
              <FaThumbsUp />
              <span className="sr-only">Like</span>
              {blog.likes_count || 0}
            </button>
            <button className="comment-btn">
              <FaComment />
              <span className="sr-only">Comment</span>
              {blog.comments_count || 0}
            </button>
          </div>
          <div className="comments-section">
            <h3>Comments ({blog.comments_count || 0})</h3>
            {isAuthenticated && (
              <div className="add-comment">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add a comment..."
                />
                <button onClick={handleAddComment}>Post</button>
              </div>
            )}
            <div className="comments-list">
              {comments.map((comment) => (
                <div key={comment.id} className="comment">
                  <p>{comment.content}</p>
                  <small>User: {comment.username}</small>
                  {isAuthenticated && comment.user_id === useAuth().user?.id && (
                    <button onClick={() => handleDeleteComment(comment.id)}>Delete</button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default BlogRead;
