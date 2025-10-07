import React, { useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import Layout from "./Layout";
import "./Profile.css";

function Profile() {
  const [blogs, setBlogs] = useState([]);
  const [editingBlog, setEditingBlog] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editImage, setEditImage] = useState(null);
  const [editVideo, setEditVideo] = useState(null);
  const [expandedBlogId, setExpandedBlogId] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetch(`http://localhost:8000/blogs/user/${user.id}`)
        .then((res) => res.json())
        .then((data) => setBlogs(data))
        .catch((err) => console.error("Error fetching user blogs:", err));
    }
  }, [user]);

  const handleEdit = (blog) => {
    setEditingBlog(blog.id);
    setEditTitle(blog.title);
    setEditContent(blog.content);
    setEditImage(null);
    setEditVideo(null);
  };

  const handleSaveEdit = async (blogId) => {
    const token = localStorage.getItem("token");
    const formData = new FormData();
    formData.append("title", editTitle);
    formData.append("content", editContent);
    if (editImage) formData.append("image", editImage);
    if (editVideo) formData.append("video", editVideo);
    formData.append("token", token);

    try {
      const response = await fetch(`http://localhost:8000/blogs/${blogId}`, {
        method: "PATCH",
        body: formData,
      });
      if (response.ok) {
        const updatedBlog = await response.json();
        setBlogs(blogs.map(blog => blog.id === blogId ? updatedBlog : blog));
        setEditingBlog(null);
        setEditImage(null);
        setEditVideo(null);
      } else {
        alert("Failed to update blog");
      }
    } catch (error) {
      console.error("Error updating blog:", error);
    }
  };

  const handleDelete = async (blogId) => {
    if (!window.confirm("Are you sure you want to delete this blog?")) return;
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(`http://localhost:8000/blogs/${blogId}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });
      if (response.ok) {
        setBlogs(blogs.filter(blog => blog.id !== blogId));
      } else {
        alert("Failed to delete blog");
      }
    } catch (error) {
      console.error("Error deleting blog:", error);
    }
  };

  const toggleContent = (id) => {
    setExpandedBlogId(expandedBlogId === id ? null : id);
  };

  return (
    <Layout>
      <div className="profile-container">
        <h2>My Blogs</h2>
        {blogs.length === 0 ? (
          <p>No blogs yet. Create one from the homepage!</p>
        ) : (
          <div className="blog-grid">
            {blogs.map((blog) => (
              <div key={blog.id} className="blog-card">
                {blog.image_url && <img src={`http://localhost:8000${blog.image_url}`} alt={blog.title} />}
                {blog.video_url && <video src={`http://localhost:8000${blog.video_url}`} controls />}
                <div className="blog-content">
                  {editingBlog === blog.id ? (
                    <>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="edit-input"
                      />
                      <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="edit-textarea"
                      />
                      <label htmlFor="editImageUpload">Change Image:</label>
                      <input
                        id="editImageUpload"
                        type="file"
                        accept="image/*"
                        onChange={(e) => setEditImage(e.target.files[0])}
                      />
                      <label htmlFor="editVideoUpload">Change Video:</label>
                      <input
                        id="editVideoUpload"
                        type="file"
                        accept="video/*"
                        onChange={(e) => setEditVideo(e.target.files[0])}
                      />
                      <button onClick={() => handleSaveEdit(blog.id)} className="save-btn">Save</button>
                      <button onClick={() => setEditingBlog(null)} className="cancel-btn">Cancel</button>
                    </>
                  ) : (
                    <>
                      <h2>{blog.title}</h2>
                      <p>
                        {expandedBlogId === blog.id ? blog.content : `${blog.content.substring(0, 100)}${blog.content.length > 100 ? '...' : ''}`}
                      </p>
                      <button onClick={() => toggleContent(blog.id)} className="read-btn">
                        {expandedBlogId === blog.id ? 'Hide' : 'Read'}
                      </button>
                      <div className="blog-actions">
                        <button onClick={() => handleEdit(blog)} className="edit-btn">Edit</button>
                        <button onClick={() => handleDelete(blog.id)} className="delete-btn">Delete</button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

export default Profile;
