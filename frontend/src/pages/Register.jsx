import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  UserPlus, User, Mail, Phone, Lock,
  Sparkles, CheckCircle, XCircle
} from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Lottie from "lottie-react";
import successAnim from "../assets/success1.json";
import { useTheme } from "../contexts/ThemeContext";

const Register = () => {
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const [suggestions, setSuggestions] = useState([]);
  const [usernameStatus, setUsernameStatus] = useState(null);
  const [emailStatus, setEmailStatus] = useState(null);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const { isDarkTheme } = useTheme();

  const navigate = useNavigate();

  // 🌟 Username suggestions
  useEffect(() => {
    if (fullName.trim().length === 0) {
      setSuggestions([]);
      return;
    }
    const parts = fullName.trim().toLowerCase().split(" ");
    const base = parts.join("");
    const randomNum = () => Math.floor(Math.random() * 1000);
    setSuggestions([
      base,
      base + randomNum(),
      parts[0] + "_" + (parts[1]?.charAt(0) || ""),
      parts[0] + randomNum(),
    ]);
  }, [fullName]);

  // 🔁 Live username check
  useEffect(() => {
    if (!username) return;
    const timeout = setTimeout(() => {
      axios
        .post("http://localhost:5000/auth/check-username", { username })
        .then((res) => setUsernameStatus(res.data.exists))
        .catch(() => setUsernameStatus(null));
    }, 500);
    return () => clearTimeout(timeout);
  }, [username]);

  // 🔁 Live email check
  useEffect(() => {
    if (!email || !email.endsWith("@gmail.com")) return;
    const timeout = setTimeout(() => {
      axios
        .post("http://localhost:5000/auth/check-email", { email })
        .then((res) => setEmailStatus(res.data.exists))
        .catch(() => setEmailStatus(null));
    }, 500);
    return () => clearTimeout(timeout);
  }, [email]);

  // ✅ Validation status
  const isValidFullName = fullName.trim().length >= 3;
  const isValidPhone = /^\d{10}$/.test(phone);
  const isValidEmail = email.endsWith("@gmail.com") && emailStatus === false;
  const isValidUsername = username && usernameStatus === false;
  const isValidPassword =
    password.length >= 6 && /[!@#$%^&*]/.test(password);

  const passwordStrength = () => {
    const strongRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*])(?=.*[0-9]).{8,}$/;
    const mediumRegex =
      /^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[!@#$%^&*]).{6,}$/;

    if (strongRegex.test(password)) return "strong";
    if (mediumRegex.test(password)) return "medium";
    return "weak";
  };

  const getIcon = (valid) =>
    valid ? (
      <CheckCircle className="absolute right-3 top-3 text-green-500" size={20} />
    ) : (
      <XCircle className="absolute right-3 top-3 text-red-500" size={20} />
    );

  const validateForm = () => {
    if (!isValidFullName || !isValidUsername || !isValidEmail || !isValidPhone || !isValidPassword) {
      setMsg("Please correct all fields.");
      return false;
    }
    return true;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;
    setLoading(true);
    setMsg("");

    try {
      const res = await axios.post("http://localhost:5000/auth/register", {
        fullName,
        username,
        email,
        phone,
        password,
      });
      setMsg(res.data.message);
      if (res.data.success) {
        setShowSuccess(true);
        setTimeout(() => navigate("/login"), 4000);
      }
    } catch (err) {
      setMsg(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className={`min-h-screen pt-20 flex justify-center items-center px-4 ${
        isDarkTheme
          ? 'bg-gradient-to-br from-slate-900 via-green-900 to-emerald-900'
          : 'bg-gradient-to-tr from-green-100 to-blue-100'
      }`}>
        <div className={`w-full max-w-xl shadow-2xl backdrop-blur-lg rounded-3xl p-8 border ${
          isDarkTheme
            ? 'bg-white/10 border-green-400/50'
            : 'bg-white/40 border-white/30'
        }`}>
          <h2 className={`text-3xl font-bold text-center mb-6 ${
            isDarkTheme ? 'text-white' : 'text-green-700'
          }`}>
            <Sparkles className={`inline-block mr-2 ${
              isDarkTheme ? 'text-green-400' : 'text-green-500'
            }`} />
            Create Your Account
          </h2>

          {showSuccess ? (
            <Lottie animationData={successAnim} loop={false} className="h-56" />
          ) : (
            <div className="grid gap-4">
              {/* Full Name */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={`w-full pl-10 pr-10 py-3 rounded-xl border focus:ring-2 outline-none ${
                    isDarkTheme
                      ? 'border-gray-600 bg-white/20 text-white placeholder-gray-300'
                      : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500'
                  }`}
                />
                <User className={`absolute left-3 top-3 ${
                  isDarkTheme ? 'text-gray-300' : 'text-gray-400'
                }`} size={18} />
                {fullName && getIcon(isValidFullName)}
              </div>

              {/* Suggestions */}
              {suggestions.length > 0 && (
                <div className="flex flex-wrap gap-2 -mt-2">
                  {suggestions.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => setUsername(s)}
                      className="text-sm px-3 py-1 rounded-full bg-green-100 text-green-800 hover:bg-green-200"
                    >
                      @{s}
                    </button>
                  ))}
                </div>
              )}

              {/* Username */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.trim())}
                  className="w-full pl-10 pr-10 py-3 rounded-xl border border-gray-300 focus:ring-2 outline-none"
                />
                <User className="absolute left-3 top-3 text-gray-400" size={18} />
                {username && getIcon(isValidUsername)}
                {usernameStatus === true && (
                  <p className="text-sm text-red-600 mt-1">Username is taken</p>
                )}
                {usernameStatus === false && (
                  <p className="text-sm text-green-600 mt-1">Username is available</p>
                )}
              </div>

              {/* Email */}
              <div className="relative">
                <input
                  type="email"
                  placeholder="Email (@gmail.com)"
                  value={email}
                  onChange={(e) => setEmail(e.target.value.trim())}
                  className="w-full pl-10 pr-10 py-3 rounded-xl border border-gray-300 focus:ring-2 outline-none"
                />
                <Mail className="absolute left-3 top-3 text-gray-400" size={18} />
                {email && getIcon(isValidEmail)}
                {email && !email.endsWith("@gmail.com") && (
                  <p className="text-sm text-red-600 mt-1">Must end with @gmail.com</p>
                )}
                {emailStatus === true && (
                  <p className="text-sm text-red-600 mt-1">Email already registered</p>
                )}
                {emailStatus === false && email.endsWith("@gmail.com") && (
                  <p className="text-sm text-green-600 mt-1">Email is available</p>
                )}
              </div>

              {/* Phone */}
              <div className="relative">
                <input
                  type="tel"
                  placeholder="Phone (10 digits)"
                  value={phone}
                  onChange={(e) =>
                    setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                  }
                  className="w-full pl-10 pr-10 py-3 rounded-xl border border-gray-300 focus:ring-2 outline-none"
                />
                <Phone className="absolute left-3 top-3 text-gray-400" size={18} />
                {phone && getIcon(isValidPhone)}
                {!isValidPhone && phone.length > 0 && (
                  <p className="text-sm text-red-600 mt-1">Phone must be 10 digits</p>
                )}
              </div>

              {/* Password */}
              <div className="relative">
                <input
                  type="password"
                  placeholder="Password (min 6 + special char)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-3 rounded-xl border border-gray-300 focus:ring-2 outline-none"
                />
                <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
                {password && getIcon(isValidPassword)}
              </div>

              {/* Password strength */}
              {password.length > 0 && (
                <p className={`text-sm ml-1 ${passwordStrength() === "strong"
                  ? "text-green-600"
                  : passwordStrength() === "medium"
                    ? "text-yellow-600"
                    : "text-red-600"
                  }`}>
                  Strength: {passwordStrength()}
                </p>
              )}

              {/* Register */}
              <button
                onClick={handleRegister}
                disabled={loading}
                className="mt-4 w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-xl transition"
              >
                <UserPlus size={18} />
                {loading ? "Registering..." : "Register"}
              </button>

              {msg && (
                <div
                  className={`mt-4 text-center text-sm px-4 py-2 rounded-lg font-medium ${msg.includes("success")
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                    }`}
                >
                  {msg}
                </div>
              )}
            </div>
          )}

          <p className="mt-6 text-center text-sm text-gray-700">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-green-700 hover:underline font-semibold"
            >
              Login here
            </Link>
          </p>
        </div>
      </div>
    </>
  );
};

export default Register;
