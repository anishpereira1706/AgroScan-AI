import React from "react";
import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const AdminNavbar = () => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await axios.get("http://localhost:5000/auth/logout", { withCredentials: true });
    localStorage.removeItem("username");
    navigate("/login");
  };

  return (
    <div className="h-16 flex items-center justify-between px-8 bg-gradient-to-r from-teal-500 to-blue-500 shadow-md">
      <h1 className="text-white text-2xl font-bold animate-pulse">AgroScan Admin</h1>
      <button
        onClick={handleLogout}
        className="flex items-center gap-2 bg-white text-red-600 px-4 py-2 rounded-md hover:scale-105 transition-transform"
      >
        <LogOut size={18} />
        Logout
      </button>
    </div>
  );
};

export default AdminNavbar;
