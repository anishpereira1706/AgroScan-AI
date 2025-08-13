// src/components/RequireAuth.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const RequireAuth = ({ children }) => {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkLogin = async () => {
      try {
        const res = await axios.get("http://localhost:5000/auth/check", {
          withCredentials: true,
        });

        if (!res.data.loggedIn) {
          navigate("/login");
        }
      } catch (err) {
        navigate("/login");
      } finally {
        setChecking(false);
      }
    };

    checkLogin();
  }, []);

  if (checking) {
    return (
      <div className="h-screen flex items-center justify-center bg-white">
        <p className="text-green-700 font-semibold text-lg">Checking session...</p>
      </div>
    );
  }

  return children;
};

export default RequireAuth;
