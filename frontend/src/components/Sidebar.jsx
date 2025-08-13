// src/components/Sidebar.jsx
import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Home, UploadCloud, Info, LogOut, MessageSquare } from "lucide-react";
import { History as HistoryIcon } from "lucide-react"
import { motion } from "framer-motion";
import axios from "axios";
import { useTheme } from "../contexts/ThemeContext";

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isDarkTheme } = useTheme();

  const links = [
    { to: "/", label: "Home", icon: <Home size={24} /> },
    { to: "/upload", label: "Identify Disease", icon: <UploadCloud size={24} /> },
   // { to: "/history", label: "History", icon: <HistoryIcon size={24} /> },
    { to: "/report", label: "History", icon: <HistoryIcon size={24} /> },
    { to: "/about", label: "About Us", icon: <Info size={24} /> },
    { to: "/contact", label: "Contact Us", icon: <MessageSquare size={24} /> },
  ];

  const handleLogout = async () => {
    try {
      console.log("Logout button clicked"); // Debug log
      const response = await axios.get("http://localhost:5000/auth/logout", {
        withCredentials: true,
      });
      console.log("Logout response:", response); // Debug log

      // Force a page refresh to clear all state
      window.location.href = "/login";
    } catch (error) {
      console.error("Logout failed", error);
      // Even if logout fails, redirect to login
      window.location.href = "/login";
    }
  };

  return (
    <motion.div
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 120 }}
      className={`fixed top-16 left-0 h-[calc(100vh-4rem)] w-70 backdrop-blur-lg shadow-xl z-40 border-r flex flex-col justify-between ${
        isDarkTheme
          ? 'bg-slate-900/90 border-green-400/30'
          : 'bg-white/40 border-green-300'
      }`}
    >
      {/* Navigation Links */}
      <div className="flex flex-col items-start p-6 space-y-4 mt-6">
        {links.map(({ to, label, icon }) => {
          const isActive = location.pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={`flex items-center w-full px-4 py-3 rounded-xl text-base font-semibold transition-all duration-200 ${
                isActive
                  ? (isDarkTheme
                      ? "bg-green-500 text-white shadow-md"
                      : "bg-green-600 text-white shadow-md")
                  : (isDarkTheme
                      ? "text-gray-200 hover:bg-white/20 hover:text-white"
                      : "text-green-900 hover:bg-green-200")
              }`}
            >
              <span className="mr-4">{icon}</span>
              {label}
            </Link>
          );
        })}
      </div>

      {/* Logout Button */}
      <div className="px-6 pb-6">
        <button
          onClick={handleLogout}
          className={`flex items-center w-full px-4 py-3 rounded-xl text-base font-semibold text-white transition duration-200 ${
            isDarkTheme
              ? 'bg-red-600 hover:bg-red-700'
              : 'bg-red-500 hover:bg-red-600'
          }`}
        >
          <LogOut size={24} className="mr-3" />
          Logout
        </button>
      </div>
    </motion.div>
  );
};

export default Sidebar;
