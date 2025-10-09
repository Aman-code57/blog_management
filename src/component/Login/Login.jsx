import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../Homepage/AuthContext";
import Input from "../common/Input";
import "./Login.css";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const { login } = useAuth();

  const validateUsername = () => {
    if (!username.trim()) {
      setUsernameError("Username is required");
      return false;
    } else {
      setUsernameError("");
      return true;
    }
  };

  const validatePassword = () => {
    if (!password.trim()) {
      setPasswordError("Password is required");
      return false;
    } else {
      setPasswordError("");
      return true;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const isUsernameValid = validateUsername();
    const isPasswordValid = validatePassword();
    if (!isUsernameValid || !isPasswordValid) {
      return;
    }
    try {
      const response = await fetch("http://localhost:8000/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });
      if (response.ok) {
        const data = await response.json();
        login(data.access_token);
      } else {
        setError("Invalid credentials");
      }
    } catch {
      setError("Login failed");
    }
  };

  return (
    <div className="page-container">
      <nav className="navbar">
        <h1>Blog Management</h1>
        <button onClick={() => window.location.href = "/"} className="back-button">Blogpage</button>
      </nav>
      <div className="login-container">
        <h2>Login</h2>
      <form onSubmit={handleSubmit}>
        <Input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          onBlur={validateUsername}
          error={usernameError}
          required
        />
        <Input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onBlur={validatePassword}
          error={passwordError}
          required
        />
        <button type="submit">Login</button>
        <Link to="/forgot-password">Forgot Password?</Link>
        {error && <p className="errored">{error}</p>}
      </form>
      <p>
        Don't have an account? <a href="/register">Register</a>
      </p>
      </div>
    </div>
  );
}

export default Login;
