import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
// ...same imports
import {
  Sun,
  ThermometerSun,
  Droplets,
  Sprout,
  AlertCircle,
  Loader2,
  CheckCircle2,
  BarChart3,
  Leaf,
  Lightbulb,
} from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";

const FullReport = () => {
  const { predictionId } = useParams();
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState("");
  const { isDarkTheme } = useTheme();

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/prediction/${predictionId}`, {
          withCredentials: true,
        });

        const { prediction } = res.data;
        const predictedClass = prediction?.prediction?.class;
        const iotId = prediction?.iot_id;

        if (!iotId || !predictedClass) {
          setError("⚠️ Missing IoT data or prediction class.");
          return;
        }

        const iotRes = await axios.get(`http://localhost:5000/iot/${iotId}`, {
          withCredentials: true,
        });

        const { temperature, humidity, moisture, light } = iotRes.data;

        const adviceRes = await axios.post(
          `http://localhost:5000/get-iot-advice`,
          {
            predicted_class: predictedClass,
            temperature,
            humidity,
            moisture,
            light,
          },
          { withCredentials: true }
        );

        setAnalysis({
          prediction,
          sensors: { temperature, humidity, moisture, light },
          advice: adviceRes.data,
        });
      } catch (err) {
        console.error("❌ Error fetching full report:", err);
        setError("Something went wrong while loading the full report.");
      }
    };

    fetchReport();
  }, [predictionId]);

  if (error) {
    return (
      <div className={`pt-24 px-6 max-w-6xl mx-auto text-center ${
        isDarkTheme ? 'text-white' : 'text-gray-900'
      }`}>
        <AlertCircle className="w-10 h-10 text-red-600 mx-auto" />
        <p className="text-red-600 text-lg font-semibold mt-4">{error}</p>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className={`pt-24 px-6 max-w-6xl mx-auto text-center animate-pulse ${
        isDarkTheme ? 'text-white' : 'text-gray-900'
      }`}>
        <Loader2 className={`w-10 h-10 mx-auto animate-spin ${
          isDarkTheme ? 'text-green-400' : 'text-green-700'
        }`} />
        <p className={`text-lg font-medium mt-2 ${
          isDarkTheme ? 'text-green-400' : 'text-green-700'
        }`}>Loading full report...</p>
      </div>
    );
  }

  const { prediction, sensors, advice } = analysis;

  return (
    <div className="pt-20 pb-20 px-5 md:px-8 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className={`rounded-t-3xl px-8 py-7 flex items-center gap-3 shadow-lg ${
        isDarkTheme
          ? 'bg-green-700 text-white'
          : 'bg-green-800 text-white'
      }`}>
        <CheckCircle2 className="w-7 h-7 text-white" />
        <h2 className="text-3xl md:text-4xl font-bold">Full Crop & Soil Report</h2>
      </div>

      {/* Main Box */}
      <div className={`rounded-b-3xl shadow-xl px-6 md:px-12 py-10 space-y-10 border ${
        isDarkTheme
          ? 'bg-gray-800 border-green-600 text-white'
          : 'bg-white border-green-200 text-gray-900'
      }`}>
        {/* Disease Info */}
        <section className={`space-y-3 text-[1rem] md:text-[1.05rem] ${
          isDarkTheme ? 'text-gray-200' : 'text-gray-800'
        }`}>
          <InfoRow label="Disease" value={prediction.prediction.class} color="text-red-600" isDarkTheme={isDarkTheme} />
          <InfoRow label="Confidence" value={`${(prediction.prediction.confidence * 100).toFixed(2)}%`} isDarkTheme={isDarkTheme} />
          <InfoRow label="Cause" value={prediction.details?.cause} isDarkTheme={isDarkTheme} />
          <InfoRow label="Precaution" value={prediction.details?.cure} isDarkTheme={isDarkTheme} />
        </section>

        {/* Sensor Readings */}
        <Divider title="Sensor Readings" isDarkTheme={isDarkTheme} />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <SensorCard icon={<ThermometerSun />} label="Temperature" value={`${sensors.temperature}°C`} isDarkTheme={isDarkTheme} />
          <SensorCard icon={<Droplets />} label="Humidity" value={`${sensors.humidity}%`} isDarkTheme={isDarkTheme} />
          <SensorCard icon={<Sprout />} label="Soil Moisture" value={sensors.moisture} isDarkTheme={isDarkTheme} />
          <SensorCard icon={<Lightbulb />} label="Light" value={sensors.light} isDarkTheme={isDarkTheme} />
        </div>

        {/* Suggestions */}
        <Divider title="Suggestions" isDarkTheme={isDarkTheme} />
        <ul className={`space-y-2 text-base list-disc list-inside ${
          isDarkTheme ? 'text-gray-300' : 'text-gray-700'
        }`}>
          <li><strong>Temperature:</strong> {advice.temperature_status}</li>
          <li><strong>Humidity:</strong> {advice.humidity_status}</li>
          <li><strong>Moisture:</strong> {advice.moisture_status}</li>
          <li><strong>Light:</strong> {advice.light_status}</li>
          <li><strong>Advice:</strong> {advice.general_advice}</li>
        </ul>

        {/* Ideal Soil */}
        {advice.ideal_soil_profile && (
          <>
            <Divider title="Ideal Soil Profile" icon={<BarChart3 className="w-5 h-5" />} isDarkTheme={isDarkTheme} />
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
              {Object.entries(advice.ideal_soil_profile).map(([key, val]) => (
                <div key={key} className={`p-4 rounded-md border shadow-sm ${
                  isDarkTheme
                    ? 'bg-gray-700 border-gray-600 text-gray-200'
                    : 'bg-gray-50 border-gray-200 text-gray-900'
                }`}>
                  <strong className="capitalize">{key.replace(/_/g, " ")}:</strong> {val}
                </div>
              ))}
            </div>
          </>
        )}

        {/* Alternate Crops */}
        <Divider title="Alternate Crop Suggestions" icon={<Leaf className="w-5 h-5" />} isDarkTheme={isDarkTheme} />
        {advice.alternate_crops?.length > 0 ? (
          <ul className={`space-y-2 text-base ${
            isDarkTheme ? 'text-gray-200' : 'text-gray-800'
          }`}>
            {advice.alternate_crops.map((crop, idx) => (
              <li key={idx} className={`transition px-4 py-2 rounded-md border shadow-sm ${
                isDarkTheme
                  ? 'bg-green-800 hover:bg-green-700 border-green-600 text-gray-200'
                  : 'bg-green-50 hover:bg-green-100 border-green-200 text-gray-800'
              }`}>
                ✅ <strong>{crop.name}</strong> — {crop.reason}
              </li>
            ))}
          </ul>
        ) : (
          <p className="italic text-red-500">❌ No suitable alternate crops found.</p>
        )}
      </div>
    </div>
  );
};

// Components

const SensorCard = ({ label, icon, value, isDarkTheme }) => (
  <div className={`transition rounded-xl p-5 text-center border shadow-sm ${
    isDarkTheme
      ? 'bg-green-800 hover:bg-green-700 border-green-600'
      : 'bg-green-50 hover:bg-green-100 border-green-200'
  }`}>
    <div className={isDarkTheme ? 'text-green-300 mb-1' : 'text-green-700 mb-1'}>{icon}</div>
    <p className={`text-sm font-semibold ${
      isDarkTheme ? 'text-green-200' : 'text-green-800'
    }`}>{label}</p>
    <p className={`text-lg font-bold ${
      isDarkTheme ? 'text-white' : 'text-gray-900'
    }`}>{value}</p>
  </div>
);

const InfoRow = ({ label, value, color, isDarkTheme }) => (
  <p className="leading-relaxed">
    <strong className={isDarkTheme ? 'text-white' : 'text-gray-900'}>{label}:</strong>{" "}
    <span className={`${color || (isDarkTheme ? "text-gray-300" : "text-gray-700")} font-medium`}>{value}</span>
  </p>
);

const Divider = ({ title, icon, isDarkTheme }) => (
  <h3 className={`text-xl md:text-2xl font-semibold border-l-4 pl-4 mb-4 flex items-center gap-2 ${
    isDarkTheme
      ? 'text-green-300 border-green-400'
      : 'text-green-800 border-green-600'
  }`}>
    {icon} {title}
  </h3>
);

export default FullReport;

