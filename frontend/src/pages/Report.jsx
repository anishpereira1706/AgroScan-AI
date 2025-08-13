import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Sprout,
  Info,
  HeartPulse,
  ShieldCheck,
  CalendarDays,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useTheme } from "../contexts/ThemeContext";

const AdvancedHistory = () => {
  const [history, setHistory] = useState([]);
  const [filteredHistory, setFilteredHistory] = useState([]);
  const [filter, setFilter] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const { isDarkTheme } = useTheme();

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await axios.get("http://localhost:5000/advanced-history", {
          withCredentials: true,
        });
        setHistory(res.data);
        setFilteredHistory(res.data);
      } catch (err) {
        console.error("Failed to fetch advanced history:", err);
      }
    };
    fetchHistory();
  }, []);

  useEffect(() => {
    let filtered = [...history];

    if (filter === "linked") {
      filtered = filtered.filter((record) => record.iot_linked);
    } else if (filter === "unlinked") {
      filtered = filtered.filter((record) => !record.iot_linked);
    }

    if (fromDate) {
      filtered = filtered.filter(
        (record) => new Date(record.timestamp) >= new Date(fromDate)
      );
    }

    if (toDate) {
      filtered = filtered.filter(
        (record) => new Date(record.timestamp) <= new Date(toDate)
      );
    }

    setFilteredHistory(filtered);
  }, [filter, fromDate, toDate, history]);

  return (
    <div className="pt-24 px-4 md:px-10 pb-10">
      <h1 className={`text-4xl font-bold mb-10 text-center drop-shadow-md ${
        isDarkTheme ? 'text-white' : 'text-green-800'
      }`}>
        Prediction History
      </h1>

      {/* Filters */}
<div className={`shadow-sm border rounded-lg p-6 mb-10 w-full ${
  isDarkTheme
    ? 'bg-white/10 backdrop-blur-md border-green-400/50'
    : 'bg-white border-gray-200'
}`}>
  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
    
    <div className="flex flex-col w-full">
      <label className={`text-sm mb-1 font-medium ${
        isDarkTheme ? 'text-gray-200' : 'text-gray-600'
      }`}>Report Type</label>
      <select
        className={`border px-4 py-2 rounded w-full ${
          isDarkTheme
            ? 'border-gray-600 bg-slate-700 text-white'
            : 'border-gray-300 bg-white text-gray-900'
        }`}
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      >
        <option value="all">All Reports</option>
        <option value="linked">Soil Analyzed</option>
        <option value="unlinked">Not Yet Analyzed</option>
      </select>
    </div>

    <div className="flex flex-col w-full">
      <label className={`text-sm mb-1 font-medium ${
        isDarkTheme ? 'text-gray-200' : 'text-gray-600'
      }`}>From Date</label>
      <input
        type="date"
        className={`border px-3 py-2 rounded w-full ${
          isDarkTheme
            ? 'border-gray-600 bg-slate-700 text-white'
            : 'border-gray-300 bg-white text-gray-900'
        }`}
        value={fromDate}
        onChange={(e) => setFromDate(e.target.value)}
      />
    </div>

    <div className="flex flex-col w-full">
      <label className={`text-sm mb-1 font-medium ${
        isDarkTheme ? 'text-gray-200' : 'text-gray-600'
      }`}>To Date</label>
      <input
        type="date"
        className={`border px-3 py-2 rounded w-full ${
          isDarkTheme
            ? 'border-gray-600 bg-slate-700 text-white'
            : 'border-gray-300 bg-white text-gray-900'
        }`}
        value={toDate}
        onChange={(e) => setToDate(e.target.value)}
      />
    </div>

  </div>
</div>


      {filteredHistory.length === 0 ? (
        <p className={`text-center ${
          isDarkTheme ? 'text-gray-300' : 'text-gray-600'
        }`}>No prediction history found.</p>
      ) : (
        <div className="grid gap-8 sm:grid-cols-2">
          {filteredHistory.map((record, index) => (
            <div
              key={index}
              className={`shadow-md rounded-xl overflow-hidden transition-transform transform hover:scale-105 hover:shadow-xl flex flex-col md:flex-row ${
                isDarkTheme
                  ? 'bg-slate-800/90 backdrop-blur-md border border-green-400/60 shadow-2xl'
                  : 'bg-white border border-gray-200'
              }`}
            >
              {/* Image Side */}
              <div className="md:w-1/3 w-full h-48 md:h-auto">
                <img
                  src={`http://localhost:5000/uploads/${encodeURIComponent(record.image_filename)}`}
                  alt="Prediction"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Content Side */}
              <div className="flex flex-col justify-between p-5 md:w-2/3">
                <div className={`text-sm ${
                  isDarkTheme
                    ? 'text-gray-200 divide-y divide-gray-600'
                    : 'text-gray-700 divide-y divide-gray-200'
                }`}>
                  <div className="flex items-center gap-3 py-2">
                    <Sprout className="text-green-600 min-w-[20px]" />
                    <span className={`font-semibold w-28 ${
                      isDarkTheme ? 'text-gray-200' : 'text-gray-700'
                    }`}>Disease:</span>
                    <span className={`flex-1 ${
                      isDarkTheme ? 'text-white' : 'text-gray-800'
                    }`}>{record.prediction.class}</span>
                  </div>

                  <div className="flex items-center gap-3 py-2">
                    <HeartPulse className="text-purple-600 min-w-[20px]" />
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
                    <Info className="text-red-500 min-w-[20px]" />
                    <span className={`font-semibold w-28 ${
                      isDarkTheme ? 'text-gray-200' : 'text-gray-700'
                    }`}>Cause:</span>
                    <span className={`flex-1 ${
                      isDarkTheme ? 'text-white' : 'text-gray-800'
                    }`}>{record.details?.cause || "N/A"}</span>
                  </div>

                  <div className="flex items-center gap-3 py-2">
                    <ShieldCheck className="text-green-700 min-w-[20px]" />
                    <span className={`font-semibold w-28 ${
                      isDarkTheme ? 'text-gray-200' : 'text-gray-700'
                    }`}>Precaution:</span>
                    <span className={`flex-1 ${
                      isDarkTheme ? 'text-white' : 'text-gray-800'
                    }`}>{record.details?.cure || "N/A"}</span>
                  </div>
                </div>

                <p className={`text-xs mt-4 flex items-center gap-1 ${
                  isDarkTheme ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  <CalendarDays /> {record.timestamp}
                </p>

                <div className="mt-4">
                  {record.iot_linked ? (
                    <Link
                      to={`/view-report/${record._id}`}
                      className={`inline-block px-4 py-2 text-white text-sm font-medium rounded transition ${
                        isDarkTheme
                          ? 'bg-blue-600 hover:bg-blue-700'
                          : 'bg-blue-500 hover:bg-blue-600'
                      }`}
                    >
                      View Full Report
                    </Link>
                  ) : (
                    <Link
                      to={`/run-analysis/${record._id}`}
                      state={{ predictedClass: record.prediction.class }}
                      className={`inline-block px-4 py-2 text-white text-sm font-medium rounded transition ${
                        isDarkTheme
                          ? 'bg-yellow-600 hover:bg-yellow-700'
                          : 'bg-yellow-500 hover:bg-yellow-600'
                      }`}
                    >
                      Run Soil Analysis
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdvancedHistory;
