import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  FaLeaf,
  FaInfoCircle,
  FaHeartbeat,
  FaShieldAlt,
  FaCalendarAlt,
} from "react-icons/fa";
import { useTheme } from "../contexts/ThemeContext";

const History = () => {
  const [history, setHistory] = useState([]);
  const { isDarkTheme } = useTheme();

  // Debug log to check theme state
  console.log("History page - isDarkTheme:", isDarkTheme);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await axios.get("http://localhost:5000/history", {
          withCredentials: true,
        });
        setHistory(res.data);
      } catch (err) {
        console.error("Failed to fetch history:", err);
      }
    };
    fetchHistory();
  }, []);

  return (
    <div className="pt-24 px-4 md:px-10 pb-10">
      <h1 className={`text-4xl font-bold mb-10 text-center drop-shadow-md ${
        isDarkTheme ? 'text-white' : 'text-green-800'
      }`}>
        🌿 Prediction History
      </h1>

      {/* Debug indicator */}
      <div className={`text-center mb-4 p-2 rounded ${
        isDarkTheme ? 'bg-green-600 text-white' : 'bg-green-100 text-green-800'
      }`}>
        Theme: {isDarkTheme ? 'Dark' : 'Light'} Mode
      </div>

      {history.length === 0 ? (
        <p className={`text-center ${
          isDarkTheme ? 'text-gray-300' : 'text-gray-600'
        }`}>No history found.</p>
      ) : (
        <div className="grid gap-8 sm:grid-cols-2">
          {history.map((record, index) => (
            <div
              key={index}
              className={`shadow-md rounded-xl overflow-hidden transition-transform transform hover:scale-105 hover:shadow-xl flex flex-col md:flex-row ${
                isDarkTheme
                  ? 'bg-slate-800/90 backdrop-blur-md border border-green-400/60 shadow-2xl'
                  : 'bg-white border border-gray-200'
              }`}
            >
              {/* Right Side Image */}
              <div className="md:w-1/3 w-full h-48 md:h-auto">
                <img
                  src={`http://localhost:5000/uploads/${encodeURIComponent(record.image_filename)}`}
                  alt="Prediction"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Left Side Content */}
              <div className="flex flex-col justify-between p-5 md:w-2/3">
                <div className={`text-sm ${
                  isDarkTheme
                    ? 'text-gray-200 divide-y divide-gray-600'
                    : 'text-gray-700 divide-y divide-gray-200'
                }`}>
                  <div className="flex items-center gap-3 py-2">
                    <FaLeaf className="text-green-600 min-w-[20px]" />
                    <span className={`font-semibold w-28 ${
                      isDarkTheme ? 'text-gray-200' : 'text-gray-700'
                    }`}>Disease:</span>
                    <span className={`flex-1 ${
                      isDarkTheme ? 'text-white' : 'text-gray-800'
                    }`}>{record.prediction.class}</span>
                  </div>

                  <div className="flex items-center gap-3 py-2">
                    <FaHeartbeat className="text-purple-600 min-w-[20px]" />
                    <span className={`font-semibold w-28 ${
                      isDarkTheme ? 'text-gray-200' : 'text-gray-700'
                    }`}>Confidence:</span>
                    <span className={`flex-1 ${
                      isDarkTheme ? 'text-white' : 'text-gray-800'
                    }`}>
                      {(record.prediction.confidence * 100).toFixed(2)}%
                    </span>
                  </div>

                  <div className="flex items-center gap-3 py-2">
                    <FaInfoCircle className="text-red-500 min-w-[20px]" />
                    <span className={`font-semibold w-28 ${
                      isDarkTheme ? 'text-gray-200' : 'text-gray-700'
                    }`}>Cause:</span>
                    <span className={`flex-1 ${
                      isDarkTheme ? 'text-white' : 'text-gray-800'
                    }`}>{record.details?.cause || "N/A"}</span>
                  </div>

                  <div className="flex items-center gap-3 py-2">
                    <FaShieldAlt className="text-green-700 min-w-[20px]" />
                    <span className={`font-semibold w-28 ${
                      isDarkTheme ? 'text-gray-200' : 'text-gray-700'
                    }`}>Precaution:</span>
                    <span className={`flex-1 ${
                      isDarkTheme ? 'text-white' : 'text-gray-800'
                    }`}>{record.details?.cure || "N/A"}</span>
                  </div>
                </div>

                <p className={`text-xs mt-5 flex items-center gap-1 ${
                  isDarkTheme ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  <FaCalendarAlt /> {record.timestamp}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;
