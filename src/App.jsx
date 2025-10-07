import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AuthProvider, useAuth } from "./component/Homepage/AuthContext";
import Home from "./component/Homepage/Homepage";
import Login from "./component/Login/Login";
import Register from "./component/Register/Register";
import CreateBlog from "./component/Homepage/CreateBlog";
import Profile from "./component/Homepage/Profile";
import About from "./component/Homepage/About";
import ForgotPassword from "./component/ForgotPassword/ForgotPassword";
import OTPForgotPassword from "./component/ForgotPassword/OTPForgotPassword";
import ResetPassword from "./component/ForgotPassword/ResetPassword";
import BlogRead from "./component/Homepage/BlogRead";

function AppContent() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/otp-forgot-password" element={<OTPForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/" element={<Home />} />
      <Route path="/create-blog" element={isAuthenticated ? <CreateBlog /> : <Navigate to="/login" />} />
      <Route path="/profile" element={isAuthenticated ? <Profile /> : <Navigate to="/login" />} />
      <Route path="/about" element={isAuthenticated ? <About /> : <Navigate to="/login" />} />
      <Route path="/blog/:blogId" element={<BlogRead />} />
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
