import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import Layout from "./Layout";
import "./CreateBlog.css";

function CreateBlog() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [video, setVideo] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (title.length > 50) {
      setError("Title must be 50 characters or less");
      return;
    }
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Please login first");
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("content", content);
    formData.append("token", token);
    formData.append("user_id", user ? user.id : "");
    if (image) formData.append("image", image);
    if (video) formData.append("video", video);

    try {
      const response = await fetch("http://localhost:8000/blogs/", {
        method: "POST",
        body: formData,
      });
      if (response.ok) {
        navigate("/");
      } else {
        const errorData = await response.json();
        setError(errorData.detail || "Failed to create blog");
      }
    } catch {
      setError("Failed to create blog");
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        setError("Please select a valid image file");
        setImage(null);
      } else {
        setError("");
        setImage(file);
      }
    }
  };

  const handleVideoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith("video/")) {
        setError("Please select a valid video file");
        setVideo(null);
      } else {
        setError("");
        setVideo(file);
      }
    }
  };

  return (
    <Layout>
      <div className="create-blog-container">
        <h2>Create New Blog</h2>
        <form onSubmit={handleSubmit}>
          <input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength="50" required/>
          <textarea type="description" placeholder="Content" value={content} onChange={(e) => setContent(e.target.value)} required/>

          <label htmlFor="imageUpload">Upload Image:</label>
          <input id="imageUpload" type="file" accept="image/*" onChange={handleImageChange}/>

          <label htmlFor="videoUpload">Upload Video:</label>
          <input id="videoUpload" type="file" accept="video/*" onChange={handleVideoChange}/>

          <button type="submit">Create Blog</button>
          {error && <p className="error">{error}</p>}
        </form>

      </div>
    </Layout>
  );
}

export default CreateBlog;
