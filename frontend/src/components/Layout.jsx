import React from "react";
import { useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { useTheme } from "../contexts/ThemeContext";

const Layout = ({ children }) => {
  const location = useLocation();
  const isHomePage = location.pathname === "/" || location.pathname === "/home";
  const isUploadPage = location.pathname === "/upload";
  const isSoilAnalysisPage = location.pathname.startsWith("/soil-analysis");
  const isHistoryPage = location.pathname === "/history" || location.pathname === "/report";
  const isAboutPage = location.pathname === "/about";
  const isContactPage = location.pathname === "/contact";
  const { isDarkTheme } = useTheme();

  const getBackgroundClass = () => {
    if (isHomePage) {
      return isDarkTheme
        ? "bg-gradient-to-br from-slate-900 via-green-900 to-emerald-900"
        : "bg-gradient-to-br from-green-300 via-blue-100 to-blue-300";
    } else if (isUploadPage || isSoilAnalysisPage || isHistoryPage || isAboutPage || isContactPage) {
      return isDarkTheme
        ? "bg-gradient-to-br from-slate-900 via-green-900 to-emerald-900"
        : "bg-gradient-to-br from-green-300 via-blue-100 to-blue-300";
    } else {
      return isDarkTheme
        ? "bg-gradient-to-br from-slate-900 via-green-900 to-emerald-900"
        : "bg-gradient-to-br from-green-300 via-blue-100 to-blue-300";
    }
  };

  return (
    <>
      <Navbar />
      <Sidebar />
      <div className={`pt-16 min-h-screen ${getBackgroundClass()}`} style={{ marginLeft: '280px' }}>
        {children}
      </div>
    </>
  );
};

export default Layout;
