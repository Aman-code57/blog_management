import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AuthProvider, useAuth } from "./AuthContext";
import Home from "./component/Homepage";
import Login from "./component/Login";
import Register from "./component/Register";
import CreateBlog from "./component/CreateBlog";
import Profile from "./component/Profile";
import About from "./component/About";
import ForgotPassword from "./component/ForgotPassword";
import OTPForgotPassword from "./component/OTPForgotPassword";
import ResetPassword from "./component/ResetPassword";
import BlogRead from "./component/BlogRead";

function AppContent() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/otp-forgot-password" element={<OTPForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/" element={isAuthenticated ? <Home /> : <Navigate to="/login" />} />
      <Route path="/create-blog" element={isAuthenticated ? <CreateBlog /> : <Navigate to="/login" />} />
      <Route path="/profile" element={isAuthenticated ? <Profile /> : <Navigate to="/login" />} />
      <Route path="/about" element={isAuthenticated ? <About /> : <Navigate to="/login" />} />
      <Route path="/blog/:blogId" element={isAuthenticated ? <BlogRead /> : <Navigate to="/login" />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
        <ToastContainer />
      </AuthProvider>
    </Router>
  );
}

export default App;
