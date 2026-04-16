// Filename: Login.js
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import logo from "../assets/logo.png"; // <-- Replace with your logo path

function Login() {
  const navigate = useNavigate();
  const [showWelcome, setShowWelcome] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // Get users from localStorage
  const getUsers = () => {
    const users = localStorage.getItem("users");
    return users ? JSON.parse(users) : [];
  };

  // Determine greeting based on current time
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "😊 Good Morning...";
    if (hour < 18) return "😊 Good Afternoon...";
    return "😊 Good Evening...";
  };

  // Handle login
  const handleLogin = () => {
    if (!username || !password) {
      setError("Please enter both username and password");
      return;
    }

    const users = getUsers();
    const user = users.find(
      (u) => u.username === username && u.password === password
    );

    if (user) {
      setError("");
      setShowWelcome(true);

      setTimeout(() => {
        localStorage.setItem("isLoggedIn", "true");
        navigate("/dashboard");
      }, 2500);
    } else {
      setError("Invalid username or password");
    }
  };

  // Forgot password
  const handleForgotPassword = () => {
    const user = prompt("Enter your username for password reset:");
    const users = getUsers();
    const found = users.find((u) => u.username === user);
    if (found) {
      alert("Your password is: " + found.password);
    } else {
      alert("Username not found!");
    }
  };

  return (
    <>
      {/* Greeting Overlay */}
      {showWelcome && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 backdrop-blur-sm">
          <h1 className="text-white text-4xl md:text-5xl lg:text-6xl font-bold text-center">
            {getGreeting()}
          </h1>
        </div>
      )}

      <div className="min-h-screen flex relative">
        {/* Left Panel with Logo */}
        <div className="w-1/2 bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center">
          <img
            src={logo}
            alt="Bhagirath Seva Sadan"
            className="w-4/5 max-w-lg object-contain drop-shadow-2xl"
          />
        </div>

        {/* Right Panel */}
        {/* Right Panel */}
        <div className="w-1/2 flex flex-col items-center justify-center bg-gradient-to-br from-purple-50 via-pink-50 to-gray-100">
          {/* Title outside of Sign In Box */}
          {/* <h1 className="text-5xl font-bold text-purple-700 mb-8 text-center">
            Bhagirath Seva Sadan
          </h1> */}

          {/* Sign In Box */}
          <div className="bg-white shadow-2xl rounded-3xl p-12 w-3/4 max-w-md relative">
            <h2 className="text-3xl font-bold mb-6 text-gray-800 text-center">
              Sign In
            </h2>

            {/* Username */}
            <div className="mb-4">
              <label className="block text-gray-600 mb-1 font-medium">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition duration-200"
              />
            </div>

            {/* Password */}
            <div className="mb-4">
              <label className="block text-gray-600 mb-1 font-medium">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition duration-200"
              />
            </div>

            {/* Error */}
            {error && (
              <p className="text-red-500 mb-4 text-sm font-medium">{error}</p>
            )}

            {/* Login Button */}
            <button
              onClick={handleLogin}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold shadow-lg hover:shadow-xl hover:from-purple-700 hover:to-pink-600 transition duration-300 mb-4"
            >
              Login
            </button>

            {/* Links */}
            <div className="flex justify-between text-sm text-gray-600">
              <Link
                to="/register"
                className="hover:text-purple-600 hover:underline"
              >
                Create an account
              </Link>
              <button
                onClick={handleForgotPassword}
                className="hover:text-purple-600 hover:underline"
              >
                Forgot Password?
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="absolute bottom-4 right-4 text-xs text-black-700">
          Developed by Arpit Pandey
        </div>
      </div>
    </>
  );
}

export default Login;
