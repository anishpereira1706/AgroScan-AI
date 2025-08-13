import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { User, Leaf, Moon, Sun } from "lucide-react";
import axios from "axios";
import { useTheme } from "../contexts/ThemeContext";

const Navbar = () => {
  const [fullName, setFullName] = useState("Guest");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const { isDarkTheme, setIsDarkTheme } = useTheme();

  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await axios.get("http://localhost:5000/auth/check", {
          withCredentials: true,
        });
        if (res.data.loggedIn) {
          setFullName(res.data.full_name || "User");
          setIsLoggedIn(true);
        }
      } catch (err) {
        console.error("Session check failed");
        setIsLoggedIn(false);
      }
    };

    checkSession();
  }, []);

  return (
    <nav className={`fixed top-0 left-0 w-full h-20 backdrop-blur-md shadow-lg border-b flex justify-between items-center px-6 z-50 ${
      isDarkTheme
        ? 'bg-slate-900/95 border-green-400/30'
        : 'bg-white/95 border-green-100'
    }`}>
      {/* Logo */}
      <Link to="/" className="flex items-center gap-3 group">
        <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-700 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-300">
          <Leaf className="w-6 h-6 text-white" />
        </div>
        <h1 className={`text-2xl font-bold ${
          isDarkTheme
            ? 'text-white'
            : 'bg-gradient-to-r from-green-600 to-green-800 bg-clip-text text-transparent'
        }`}>
          AgroScan AI
        </h1>
      </Link>

      {/* Theme Toggle & User Section */}
      <div className="flex items-center gap-4">
        {/* Theme Toggle Button */}
        <button
          onClick={() => setIsDarkTheme(!isDarkTheme)}
          className={`flex items-center gap-2 px-3 py-2 rounded-full font-medium transition-all duration-300 ${
            isDarkTheme
              ? 'bg-white/20 text-white hover:bg-white/30 border border-white/30'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300'
          }`}
          title={isDarkTheme ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
        >
          {isDarkTheme ? (
            <Sun className="w-4 h-4" />
          ) : (
            <Moon className="w-4 h-4" />
          )}
        </button>

        {/* User Section */}
        <div className="flex items-center">
          {isLoggedIn ? (
            <div className={`flex items-center gap-3 px-4 py-2 rounded-full border ${
              isDarkTheme
                ? 'bg-white/20 border-white/30 text-white'
                : 'bg-green-50 border-green-200 text-green-800'
            }`}>
              <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <span className="font-medium">{fullName}</span>
            </div>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-full font-medium hover:bg-green-700 transition-colors duration-300 shadow-lg"
            >
              <User className="w-4 h-4" />
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
