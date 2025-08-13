import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  LogIn,
  User,
  Mail,
  Lock,
  CheckCircle,
  XCircle,
  Eye,
  EyeOff,
  Sparkles,
} from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Lottie from "lottie-react";
import successAnim from "../assets/success1.json";
import { useTheme } from "../contexts/ThemeContext";

const Login = () => {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [idStatus, setIdStatus] = useState(null);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { isDarkTheme } = useTheme();

  const navigate = useNavigate();

  // Live check: username or email exists
  useEffect(() => {
    if (identifier.trim().length < 3) {
      setIdStatus(null);
      return;
    }
    const timeout = setTimeout(() => {
      axios
        .post("http://localhost:5000/auth/check-username", { username: identifier })
        .then(res => {
          if (res.data.exists) return setIdStatus(true);
          // else try email check
          return axios
            .post("http://localhost:5000/auth/check-email", { email: identifier })
            .then(res2 => setIdStatus(res2.data.exists))
            .catch(() => setIdStatus(null));
        })
        .catch(() => setIdStatus(null));
    }, 500);
    return () => clearTimeout(timeout);
  }, [identifier]);

  const getIcon = (valid) =>
    valid === true ? (
      <CheckCircle className="absolute right-3 top-3 text-green-500" size={20} />
    ) : valid === false ? (
      <XCircle className="absolute right-3 top-3 text-red-500" size={20} />
    ) : null;


  const handleLogin = async () => {
    if (!identifier || !password) {
      setMsg("Please fill in both fields.");
      return;
    }
    if (password.length < 6) {
      setMsg("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    setMsg("");

    try {
      const res = await axios.post(
        "http://localhost:5000/auth/login",
        { identifier, password },
        { withCredentials: true }
      );

      if (res.data.success) {
        setShowSuccess(true);
        // ✅ Save full_name too
        localStorage.setItem("role", res.data.role);
        localStorage.setItem("full_name", res.data.full_name);

        setTimeout(() => {
          navigate(res.data.role === "admin" ? "/admin/dashboard" : "/");
        }, 2000); // allow Lottie to finish
      } else {
        setMsg(res.data.message || "Login failed");
      }
    } catch (err) {
      setMsg(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className={`min-h-screen flex justify-center items-center px-4 pt-24 ${
        isDarkTheme
          ? 'bg-gradient-to-br from-slate-900 via-green-900 to-emerald-900'
          : 'bg-gradient-to-br from-green-200 via-white to-blue-200'
      }`}>
        <div className={`w-full max-w-md backdrop-blur-xl shadow-2xl rounded-3xl p-8 border ${
          isDarkTheme
            ? 'bg-white/10 border-green-400/50'
            : 'bg-white/40 border-white/50'
        }`}>
          {!showSuccess ? (
            <>
              <h2 className={`text-3xl font-bold text-center mb-8 ${
                isDarkTheme ? 'text-white' : 'text-green-800'
              }`}>
                <Sparkles className={`inline-block mr-2 ${
                  isDarkTheme ? 'text-green-400' : 'text-green-500'
                }`} />
                Login to AgroScan
              </h2>

              {/* Identifier Field */}
              <div className="mb-4 relative">
                <div className={`absolute left-3 top-3 ${
                  isDarkTheme ? 'text-gray-300' : 'text-gray-400'
                }`}>
                  {identifier.includes("@") ? <Mail size={18} /> : <User size={18} />}
                </div>
                <input
                  type="text"
                  placeholder="Username or Email"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value.trim())}
                  className={`w-full pl-10 pr-10 py-3 rounded-xl border focus:ring-2 focus:ring-green-400 outline-none ${
                    isDarkTheme
                      ? 'border-gray-600 bg-white/20 text-white placeholder-gray-300'
                      : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500'
                  }`}
                />
                {identifier && getIcon(idStatus)}
                {identifier && idStatus === false && (
                  <p className={`text-sm mt-1 ml-2 ${
                    isDarkTheme ? 'text-red-400' : 'text-red-600'
                  }`}>No such user/email found</p>
                )}
                {identifier && idStatus === true && (
                  <p className={`text-sm mt-1 ml-2 ${
                    isDarkTheme ? 'text-green-400' : 'text-green-600'
                  }`}>Looks good!</p>
                )}
              </div>

              {/* Password Field */}
              <div className="mb-6 relative">
                <div className={`absolute left-3 top-3 ${
                  isDarkTheme ? 'text-gray-300' : 'text-gray-400'
                }`}>
                  <Lock size={18} />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full pl-10 pr-10 py-3 rounded-xl border focus:ring-2 focus:ring-green-400 outline-none ${
                    isDarkTheme
                      ? 'border-gray-600 bg-white/20 text-white placeholder-gray-300'
                      : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500'
                  }`}
                />
                <div
                  className={`absolute right-3 top-3 cursor-pointer ${
                    isDarkTheme ? 'text-gray-300' : 'text-gray-500'
                  }`}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </div>
              </div>

              {/* Login Button */}
              <button
                onClick={handleLogin}
                disabled={loading}
                className={`w-full flex items-center justify-center gap-2 text-white font-semibold py-3 rounded-xl transition ${
                  isDarkTheme
                    ? 'bg-green-500 hover:bg-green-600'
                    : 'bg-green-600 hover:bg-green-700'
                }`}
              >
                <LogIn size={18} />
                {loading ? "Logging in..." : "Login"}
              </button>

              {/* Message */}
              {msg && (
                <div
                  className={`mt-4 text-center text-sm px-4 py-2 rounded-lg font-medium ${
                    msg.includes("success")
                      ? (isDarkTheme ? "bg-green-900/50 text-green-300" : "bg-green-100 text-green-700")
                      : (isDarkTheme ? "bg-red-900/50 text-red-300" : "bg-red-100 text-red-700")
                  }`}
                >
                  {msg}
                </div>
              )}

              {/* Link to register */}
              <p className={`mt-6 text-center text-sm ${
                isDarkTheme ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Don't have an account?{" "}
                <Link to="/register" className={`hover:underline font-semibold ${
                  isDarkTheme ? 'text-green-400' : 'text-green-700'
                }`}>
                  Register Now
                </Link>
              </p>
            </>
          ) : (
            <Lottie animationData={successAnim} loop={false} className="h-56 mx-auto" />
          )}
        </div>
      </div>
    </>
  );
};

export default Login;
