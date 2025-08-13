import { useParams, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Loader2,
  Thermometer,
  Droplet,
  Droplets,
  SunMedium,
  Zap,
  Flower,
  Settings,
  BarChart3,
  Sprout,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';

const SoilAnalysis = ({ predictedClass: propClass, predictionId: propId }) => {
  const { id: routeId } = useParams();
  const location = useLocation();
  const { isDarkTheme } = useTheme();
  const locationClass = location.state?.predictedClass;
  const [predictionId, setPredictionId] = useState(propId || routeId || '');
  const [predictedClass, setPredictedClass] = useState(propClass || locationClass || '');
  const [sensorData, setSensorData] = useState(null);
  const [advice, setAdvice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Only fetch if we have a valid prediction ID and no predicted class
    if (!predictedClass && predictionId && predictionId !== 'null' && predictionId !== null) {
      const fetchPrediction = async () => {
        try {
          const res = await axios.get(`http://localhost:5000/prediction/${predictionId}`, {
            withCredentials: true,
          });
          setPredictedClass(res.data.prediction.predicted_class);
        } catch (err) {
          setError('❌ Failed to fetch predicted class');
        }
      };
      fetchPrediction();
    }
  }, [predictedClass, predictionId]);

  const handleRunAnalysis = async () => {
    setLoading(true);
    setError('');
    setAdvice(null);
    setSensorData(null);

    try {
      await new Promise((r) => setTimeout(r, 1500));

      const res = await axios.get('http://localhost:5000/get-soil-data', {
        withCredentials: true,
      });

      const { temperature, humidity, moisture, light, id: iotId } = res.data;
      setSensorData({ temperature, humidity, moisture, light });

      // Only link if we have a valid prediction ID (not null for background detections)
      if (predictionId && predictionId !== 'null' && predictionId !== null && iotId) {
        await axios.post('http://localhost:5000/link-iot-prediction', {
          prediction_id: predictionId,
          iot_id: iotId,
        }, { withCredentials: true });
      }

      const adviceRes = await axios.post('http://localhost:5000/get-iot-advice', {
        predicted_class: predictedClass,
        temperature,
        humidity,
        moisture,
        light,
      });

      setAdvice(adviceRes.data);
    } catch (err) {
      setError('Failed to run full analysis. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`relative w-full max-w-[95rem] mx-auto rounded-3xl shadow-xl p-8 overflow-hidden mt-5 text-base ${
      isDarkTheme
        ? 'bg-white/10 backdrop-blur-md border border-green-400/50'
        : 'bg-white border border-green-300'
    }`}>
      <div className={`absolute inset-0 border-4 rounded-3xl pointer-events-none animate-pulse ${
        isDarkTheme ? 'border-green-400/30' : 'border-green-400/20'
      }`} />

      <div className="relative z-10">
        <h2 className={`text-3xl font-bold mb-6 text-center ${
          isDarkTheme ? 'text-white' : 'text-green-700'
        }`}>
          🌱 Soil Analysis
        </h2>

        {/* Button */}
        <div className="flex justify-center mb-8">
          <button
            onClick={handleRunAnalysis}
            disabled={loading}
            className={`text-white px-6 py-3 rounded-full font-semibold flex items-center gap-2 shadow-lg transition-colors ${
              isDarkTheme
                ? 'bg-green-500 hover:bg-green-600'
                : 'bg-green-600 hover:bg-green-700'
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin w-5 h-5" /> Scanning Soil...
              </>
            ) : (
              <>
                <Zap className="w-5 h-5" /> Run Full Soil Analysis
              </>
            )}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className={`px-4 py-2 rounded-md text-center mb-6 border ${
            isDarkTheme
              ? 'bg-red-900/30 text-red-300 border-red-500/50'
              : 'bg-red-100 text-red-800 border-red-300'
          }`}>
            ⚠️ {error}
          </div>
        )}

        {/* Loader */}
        {loading && (
          <div className="flex justify-center items-center h-60">
            <div className="relative w-32 h-32 rounded-full border-4 border-green-300 animate-ping" />
            <div className="absolute w-16 h-16 rounded-full bg-green-500/60 animate-pulse" />
          </div>
        )}

        {/* Sensor Data */}
        <AnimatePresence>
          {sensorData && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12"
            >
              {[
                {
                  icon: <Thermometer className="w-7 h-7 text-red-500" />,
                  label: 'Temperature',
                  value: `${sensorData.temperature} °C`,
                  borderColor: 'border-t-red-500'
                },
                {
                  icon: <Droplet className="w-7 h-7 text-blue-500" />,
                  label: 'Humidity',
                  value: `${sensorData.humidity} %`,
                  borderColor: 'border-t-blue-500'
                },
                {
                  icon: <Droplets className="w-7 h-7 text-green-600" />,
                  label: 'Soil Moisture',
                  value: `${sensorData.moisture}`,
                  borderColor: 'border-t-green-500'
                },
                {
                  icon: <SunMedium className="w-7 h-7 text-yellow-500" />,
                  label: 'Light Intensity',
                  value: `${sensorData.light}`,
                  borderColor: 'border-t-yellow-500'
                }
              ].map((item, index) => (
                <div
                  key={index}
                  className={`rounded-2xl shadow-md border p-6 pt-5 ${item.borderColor} border-t-[6px] transition-shadow hover:shadow-lg ${
                    isDarkTheme
                      ? 'bg-white/10 backdrop-blur-sm border-gray-600'
                      : 'bg-white border-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-4 mb-5">
                    <div className={`p-3 rounded-full ${
                      isDarkTheme ? 'bg-white/20' : 'bg-gray-100'
                    }`}>
                      {item.icon}
                    </div>
                    <div>
                      <p className={`text-base font-medium ${
                        isDarkTheme ? 'text-gray-300' : 'text-gray-500'
                      }`}>{item.label}</p>
                      <p className={`text-2xl font-bold ${
                        isDarkTheme ? 'text-white' : 'text-gray-800'
                      }`}>{item.value}</p>
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Advice Section */}
        <AnimatePresence>
          {advice && (
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="space-y-8"
            >
              {/* Current Conditions */}
              <section className="mt-8">
                <h3 className={`text-2xl font-bold mb-4 flex items-center gap-2 ${
                  isDarkTheme ? 'text-white' : 'text-green-800'
                }`}>
                  <Settings className="w-6 h-6" />Improvement Suggestions
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-5">
                  {[
                    ['Temperature', advice.temperature_status],
                    ['Humidity', advice.humidity_status],
                    ['Moisture', advice.moisture_status],
                    ['Light', advice.light_status]
                  ].map(([label, value], i) => (
                    <div
                      key={i}
                      className={`border-l-4 shadow-md px-6 py-4 rounded-xl flex justify-between items-center ${
                        isDarkTheme ? 'bg-white/10 backdrop-blur-sm' : 'bg-white'
                      }`}
                      style={{
                        borderColor:
                          value.includes('Critical')
                            ? '#f87171' // red-400
                            : value.includes('Low')
                              ? '#facc15' // yellow-400
                              : '#4ade80' // green-400
                      }}
                    >
                      <span className={`text-lg font-semibold ${
                        isDarkTheme ? 'text-white' : 'text-gray-800'
                      }`}>{label}</span>
                      <span
                        className={`text-sm font-bold px-3 py-1 rounded-full
            ${value.includes('Critical')
                            ? (isDarkTheme ? 'bg-red-900/50 text-red-300' : 'bg-red-100 text-red-600')
                            : value.includes('Low')
                              ? (isDarkTheme ? 'bg-yellow-900/50 text-yellow-300' : 'bg-yellow-100 text-yellow-700')
                              : (isDarkTheme ? 'bg-green-900/50 text-green-300' : 'bg-green-100 text-green-700')
                          }
                        `}
                      >
                        {value}
                      </span>
                    </div>
                  ))}
                </div>
              </section>


              {/* Smart Suggestions */}
              {advice.improvement_recommendations && (
                <section>
                  <h3 className={`text-xl font-semibold mb-2 flex items-center gap-2 ${
                    isDarkTheme ? 'text-white' : 'text-green-700'
                  }`}>
                    <Zap className="w-5 h-5" /> Smart Suggestions
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-base">
                    {Object.entries(advice.improvement_recommendations).map(([k, v]) => (
                      <div
                        key={k}
                        className={`border p-4 rounded-lg shadow-sm hover:shadow-md transition ${
                          isDarkTheme
                            ? 'bg-white/10 backdrop-blur-sm border-green-400/30'
                            : 'bg-white border-green-100'
                        }`}
                      >
                        <p className={`font-medium ${
                          isDarkTheme ? 'text-gray-300' : 'text-gray-500'
                        }`}>{k}</p>
                        <p className={isDarkTheme ? 'text-green-300' : 'text-green-800'}>{v}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Ideal Soil Profile */}
              {advice.ideal_soil_profile && (
                <section className="mt-10">
                  <h3 className={`text-2xl font-bold mb-5 flex items-center gap-2 ${
                    isDarkTheme ? 'text-white' : 'text-green-800'
                  }`}>
                    <BarChart3 className="w-6 h-6" /> Ideal Soil Profile
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {Object.entries(advice.ideal_soil_profile).map(([key, val]) => (
                      <div
                        key={key}
                        className={`border rounded-xl p-4 shadow-sm ${
                          isDarkTheme
                            ? 'bg-white/10 backdrop-blur-sm border-gray-600'
                            : 'bg-white border-gray-200'
                        }`}
                      >
                        <div className={`text-sm uppercase tracking-wide mb-1 ${
                          isDarkTheme ? 'text-gray-300' : 'text-gray-500'
                        }`}>
                          {key.replace(/_/g, ' ')}
                        </div>
                        <div className={`text-lg font-semibold ${
                          isDarkTheme ? 'text-white' : 'text-gray-800'
                        }`}>
                          {Array.isArray(val) ? val.join(', ') : val}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}


              {/* Alternate Crops */}
              <section>
                <h3 className={`text-xl font-semibold mb-4 flex items-center gap-2 ${
                  isDarkTheme ? 'text-white' : 'text-green-700'
                }`}>
                  <Sprout className="w-5 h-5" /> Alternate Crop Suggestions
                </h3>
                {advice.alternate_crops?.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {advice.alternate_crops.map((crop, i) => (
                      <div
                        key={i}
                        className={`border p-4 rounded-xl shadow hover:shadow-lg transition text-base ${
                          isDarkTheme
                            ? 'bg-white/10 backdrop-blur-sm border-green-400/30'
                            : 'bg-white border-green-200'
                        }`}
                      >
                        <h4 className={`font-semibold mb-1 ${
                          isDarkTheme ? 'text-green-300' : 'text-green-800'
                        }`}>{crop.name}</h4>
                        <p className={isDarkTheme ? 'text-gray-300' : 'text-gray-600'}>{crop.reason}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className={`text-base italic ${
                    isDarkTheme ? 'text-red-400' : 'text-red-500'
                  }`}>
                    ❌ No alternate crops suitable for current conditions.
                  </p>
                )}
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default SoilAnalysis;
