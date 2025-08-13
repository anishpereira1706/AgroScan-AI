import React, { useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import axios from "axios";

// User pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import Upload from "./pages/Upload";
import About from "./pages/About";
import Contact from "./pages/Contact";
import History from "./pages/History";
import Report from "./pages/Report"
import SoilAnalysis from "./pages/SoilAnalysis";
import FullReport from "./pages/FullReport";


// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminPredictions from "./pages/admin/AdminPredictions";
import AdminContacts from "./pages/admin/AdminContacts";
import AdminDiseases from "./pages/admin/AdminDiseases";
import AdminRecommendations from "./pages/admin/AdminRecommendations";
import AdminAlternateCrop from "./pages/admin/AdminAlternateCrop";

// Layouts
import Layout from "./components/Layout";
import AdminLayout from "./components/AdminLayout";

// Theme Context
import { ThemeProvider } from "./contexts/ThemeContext";

// --- Protect user routes (role: "user")
const PrivateRoute = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const location = useLocation();

  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await axios.get("http://localhost:5000/auth/check", {
          withCredentials: true,
        });
        if (res.data.loggedIn && res.data.role === "user") {
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
        }
      } catch {
        setIsAuthenticated(false);
      }
    };
    checkSession();
  }, [location.pathname]);

  if (isAuthenticated === null) return null; // Optional loading
  return isAuthenticated ? children : <Navigate to="/login" />;
};

// --- Protect admin routes (role: "admin")
const AdminRoute = ({ children }) => {
  const [isAdmin, setIsAdmin] = useState(null);
  const location = useLocation();

  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await axios.get("http://localhost:5000/auth/check", {
          withCredentials: true,
        });
        if (res.data.loggedIn && res.data.role === "admin") {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
        }
      } catch {
        setIsAdmin(false);
      }
    };
    checkSession();
  }, [location.pathname]);

  if (isAdmin === null) return null; // Optional loading
  return isAdmin ? children : <Navigate to="/login" />;
};

// --- Main App
const App = () => {
  const location = useLocation();
  const isAdminPath = location.pathname.startsWith("/admin");
  const isAuthPage = ["/login", "/register"].includes(location.pathname);

  return (
    <>
      {isAuthPage ? (
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      ) : isAdminPath ? (
        <AdminLayout>
          <Routes>
            <Route
              path="/admin/dashboard"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <AdminRoute>
                  <AdminUsers />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/predictions"
              element={
                <AdminRoute>
                  <AdminPredictions />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/contacts"
              element={
                <AdminRoute>
                  <AdminContacts />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/diseases"
              element={
                <AdminRoute>
                  <AdminDiseases />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/recommendations"
              element={
                <AdminRoute>
                  <AdminRecommendations />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/alternatecrops"
              element={
                <AdminRoute>
                  <AdminAlternateCrop />
                </AdminRoute>
              }
            />
            <Route path="*" element={<Navigate to="/admin/dashboard" />} />
          </Routes>
        </AdminLayout>
      ) : (
        <Layout>
          <Routes>
            <Route
              path="/"
              element={
                <PrivateRoute>
                  <Home />
                </PrivateRoute>
              }
            />
            <Route
              path="/home"
              element={
                <PrivateRoute>
                  <Home />
                </PrivateRoute>
              }
            />
            <Route
              path="/upload"
              element={
                <PrivateRoute>
                  <Upload />
                </PrivateRoute>
              }
            />
            <Route
              path="/about"
              element={
                <PrivateRoute>
                  <About />
                </PrivateRoute>
              }
            />
            <Route
              path="/contact"
              element={
                <PrivateRoute>
                  <Contact />
                </PrivateRoute>
              }
            />
            <Route
              path="/history"
              element={
                <PrivateRoute>
                  <History />
                </PrivateRoute>
              }
            />
            <Route
              path="/report"
              element={
                <PrivateRoute>
                  <Report />
                </PrivateRoute>
              }
            />
            <Route
              path="/run-analysis/:id"
              element={
                <PrivateRoute>
                  <SoilAnalysis />
                </PrivateRoute>
              }
            />
            <Route
              path="/view-report/:predictionId"
              element={
                <PrivateRoute>
                  <FullReport />
                </PrivateRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Layout>
      )}
    </>
  );
};

const AppWrapper = () => (
  <Router>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </Router>
);

export default AppWrapper;
