import React from "react";
import Layout from "./Layout";
import "./About.css";

function About() {
  return (
    <Layout>
      <div className="about-container">
        <h2>About Blog Management</h2>
        <p>
          Welcome to our Blog Management System! This application allows users to create, view, and manage their blogs effortlessly.
        </p>
        <p>
          Features include:
        </p>
        <ul>
          <li>User authentication and registration</li>
          <li>Creating blogs with text, images, and videos</li>
          <li>Viewing all blogs in a grid layout</li>
          <li>Managing personal blogs (edit and delete)</li>
          <li>Responsive design for all devices</li>
        </ul>
        <p>
          Built with React for the frontend and FastAPI for the backend.
        </p>
      </div>
    </Layout>
  );
}

export default About;
