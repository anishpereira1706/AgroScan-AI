import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  UploadCloud, Loader2, ShieldCheck, AlertTriangle,
  CheckCircle, Leaf, SatelliteDish, Eye
} from 'lucide-react';
import SoilAnalysis from './SoilAnalysis';
import { useTheme } from '../contexts/ThemeContext';

const steps = [
  '📥 Image Received',
  '🔍 Scanning Image',
  '🧠 Predicting Disease',
  '✅ Generating Results'
];

const Upload = () => {
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [diseaseDetected, setDiseaseDetected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [showResult, setShowResult] = useState(false);
  const [error, setError] = useState('');
  const [showSoilCard, setShowSoilCard] = useState(false);
  const [predictedClass, setPredictedClass] = useState('');
  const [predictionId, setPredictionId] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const navigate = useNavigate();
  const { isDarkTheme } = useTheme();

  // Helper function to check if soil analysis is available for the detected class
  const isSoilAnalysisAvailable = (detectedClass) => {
    return detectedClass && detectedClass !== "Background_without_leaves";
  };

  useEffect(() => {
    const checkLogin = async () => {
      try {
        const res = await axios.get('http://localhost:5000/auth/check', { withCredentials: true });
        if (!res.data.loggedIn) navigate('/login');
      } catch {
        navigate('/login');
      }
    };
    checkLogin();
  }, [navigate]);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file && /\.(jpe?g|png)$/i.test(file.name)) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
      setDiseaseDetected(null);
      setError('');
      setShowResult(false);
    } else {
      setError('Please upload a valid image file (.jpg, .jpeg, .png)');
      setImage(null);
      setImagePreview(null);
    }
  };

  const identifyDisease = async () => {
    if (!image) return setError('Please upload an image first.');
    setLoading(true);
    setCurrentStep(-1);
    setError('');
    setShowResult(false);
    setShowToast(false);

    const formData = new FormData();
    formData.append('image', image);

    for (let i = 0; i < steps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 1500));
      setCurrentStep(i);
    }

    await new Promise(resolve => setTimeout(resolve, 2000)); // Extra wait after last step

    try {
      const res = await axios.post('http://localhost:5000/predict', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        withCredentials: true,
      });

      const prediction = res.data.prediction;
      setPredictedClass(prediction.class);
      setPredictionId(res.data.id);
      const details = res.data.details || {};
      const [crop, disease] = prediction.class.split('___');

      // Handle background detection differently
      if (prediction.class === "Background_without_leaves") {
        setDiseaseDetected({
          crop: 'No Plant Detected',
          disease: 'Background Only',
          confidence: prediction.confidence,
          cause: details.cause || 'No plant leaf detected in the image.',
          cure: details.cure || 'Please upload a clear image of a plant leaf.',
          class: prediction.class
        });
      } else {
        setDiseaseDetected({
          crop: crop || 'Unknown Crop',
          disease: disease || 'Unknown Disease',
          confidence: prediction.confidence,
          cause: details.cause || 'No cause info available.',
          cure: details.cure || 'No cure info available.',
          class: prediction.class
        });
      }

      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);

    } catch (err) {
      setError('Prediction failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`flex flex-col items-center px-4 py-10 ${
      isDarkTheme ? '' : ''
    }`}>
      <h1 className={`text-4xl font-extrabold text-center mb-10 ${
        isDarkTheme ? 'text-white' : 'text-green-700'
      }`}>
        🌿 AgroScan AI <span className={`font-semibold ${
          isDarkTheme ? 'text-gray-300' : 'text-gray-600'
        }`}>– Smart Crop Disease Detection And Soil Analysis System</span>
      </h1>

      <div className={`w-full max-w-[95rem] rounded-3xl shadow-xl border-4 p-12 grid grid-cols-1 md:grid-cols-2 gap-12 ${
        isDarkTheme
          ? 'bg-white/10 backdrop-blur-md border-green-400/50'
          : 'bg-white/80 border-green-500'
      }`}>

        <div className="flex flex-col gap-6 justify-between">
          <label className={`cursor-pointer flex items-center justify-center w-full h-40 border-2 border-dashed rounded-2xl transition ${
            isDarkTheme
              ? 'border-green-400/60 bg-white/5 hover:bg-white/10'
              : 'border-green-400 bg-green-50 hover:bg-green-100'
          }`}>
            <input
              type="file"
              onChange={handleImageUpload}
              accept=".jpg,.jpeg,.png"
              className="hidden"
            />
            <div className="flex flex-col items-center">
              <UploadCloud className={`w-12 h-12 mb-3 ${
                isDarkTheme ? 'text-green-400' : 'text-green-600'
              }`} />
              <span className={`font-semibold text-lg ${
                isDarkTheme ? 'text-green-300' : 'text-green-800'
              }`}>Click to Upload Crop Image</span>
            </div>
          </label>

          <button
            onClick={identifyDisease}
            disabled={loading}
            className={`w-full mt-4 font-semibold py-4 rounded-xl shadow transition text-lg ${
              isDarkTheme
                ? 'bg-green-500 hover:bg-green-600 text-white'
                : 'bg-green-600 hover:bg-green-700 text-white'
            }`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="animate-spin w-6 h-6" /> Identifying...
              </span>
            ) : (
              '🧬 Identify Disease'
            )}
          </button>

          {loading && (
            <div className="w-full mt-4">
              <div className="flex justify-between text-xs mb-1">
                {steps.map((label, idx) => (
                  <span key={idx} className={`${
                    currentStep >= idx
                      ? (isDarkTheme ? 'text-green-400' : 'text-green-700')
                      : (isDarkTheme ? 'text-gray-500' : 'text-gray-400')
                  }`}>
                    {label}
                  </span>
                ))}
              </div>
              <div className={`h-3 rounded-full ${
                isDarkTheme ? 'bg-gray-700' : 'bg-gray-200'
              }`}>
                <div
                  className="bg-green-500 h-full rounded-full transition-all duration-1000"
                  style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
                ></div>
              </div>

              {currentStep === steps.length - 1 && !loading && (
                <div className={`flex items-center gap-2 mt-3 font-medium ${
                  isDarkTheme ? 'text-green-400' : 'text-green-700'
                }`}>
                  <CheckCircle className="w-5 h-5" /> Prediction Complete!
                </div>
              )}
            </div>
          )}

          {error && (
            <div className={`mt-3 px-4 py-2 rounded-lg border shadow ${
              isDarkTheme
                ? 'bg-red-900/30 text-red-300 border-red-500/30'
                : 'bg-red-100 text-red-800 border-red-300'
            }`}>
              <AlertTriangle className="inline w-5 h-5 mr-2" /> {error}
            </div>
          )}

          <button
            onClick={() => setShowResult(true)}
            disabled={!diseaseDetected}
            className={`flex items-center justify-center gap-2 text-white font-semibold py-4 rounded-xl shadow transition text-lg ${
              diseaseDetected
                ? (isDarkTheme ? 'bg-blue-500 hover:bg-blue-600' : 'bg-blue-600 hover:bg-blue-700')
                : (isDarkTheme ? 'bg-gray-600 cursor-not-allowed' : 'bg-gray-300 cursor-not-allowed')
            }`}
          >
            <Eye className="w-6 h-6" /> Show Prediction Result
          </button>
        </div>

        <div className="flex flex-col items-center gap-6">
          {imagePreview ? (
            <div className="w-80 relative group">
              <div className={`h-80 rounded-xl overflow-hidden border-4 shadow-lg transform group-hover:scale-105 transition-transform ${
                isDarkTheme
                  ? 'border-green-400/60'
                  : 'border-gradient-to-r from-green-400 to-blue-500'
              }`}>
                <img src={imagePreview} alt="Uploaded" className="object-contain w-full h-full bg-white" />
              </div>
              <div className={`mt-4 text-sm space-y-2 text-center ${
                isDarkTheme ? 'text-gray-300' : 'text-gray-600'
              }`}>
                <p><strong>Name:</strong> {image.name}</p>
                <p><strong>Size:</strong> {(image.size / 1024).toFixed(2)} KB</p>
                <p><strong>Type:</strong> {image.type}</p>
              </div>
            </div>
          ) : (
            <div className={`w-80 h-80 flex items-center justify-center text-lg border-2 border-dashed rounded-xl ${
              isDarkTheme
                ? 'text-gray-500 border-gray-600'
                : 'text-gray-400 border-gray-300'
            }`}>
              Image preview
            </div>
          )}
        </div>
      </div>

      {showResult && diseaseDetected && (
        <>
          {/* Different UI for background detection */}
          {!isSoilAnalysisAvailable(diseaseDetected?.class) ? (
            <div className={`w-full max-w-[95rem] mt-8 p-12 rounded-3xl border-2 shadow-xl animate-fade-in ${
              isDarkTheme
                ? 'bg-white/10 backdrop-blur-md border-green-400/50'
                : 'bg-white border-green-800'
            }`}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">

                {/* Left Column - Icon and Status */}
                <div className="text-center">
                  <div className="relative mx-auto mb-8">
                    <div className="w-32 h-32 mx-auto bg-gradient-to-br from-green-100 to-green-200 rounded-full flex items-center justify-center shadow-xl border-4 border-green-800">
                      <AlertTriangle className="w-16 h-16 text-green-800" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-10 h-10 bg-red-500 rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-white font-bold text-sm">!</span>
                    </div>
                  </div>

                  <h2 className={`text-4xl font-bold mb-4 ${
                    isDarkTheme ? 'text-white' : 'text-green-800'
                  }`}>No Leaf Detected</h2>
                  <div className="w-24 h-1 bg-gradient-to-r from-green-600 to-green-800 mx-auto mb-6 rounded-full"></div>

                  <div className={`rounded-2xl p-6 border-2 shadow-lg ${
                    isDarkTheme
                      ? 'bg-white/10 backdrop-blur-sm border-green-400/50'
                      : 'bg-gradient-to-br from-green-50 to-green-100 border-green-700'
                  }`}>
                    <div className="flex items-center justify-center mb-4">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-md ${
                        isDarkTheme ? 'bg-green-600' : 'bg-green-800'
                      }`}>
                        <span className="text-white font-bold text-lg">AI</span>
                      </div>
                    </div>
                    <p className={`text-xl mb-4 leading-relaxed font-medium ${
                      isDarkTheme ? 'text-gray-200' : 'text-gray-800'
                    }`}>
                      Our AI system couldn't detect any plant leaf in your uploaded image.
                    </p>
                    <div className={`rounded-xl p-4 border-2 shadow-md ${
                      isDarkTheme
                        ? 'bg-white/10 border-green-400/50'
                        : 'bg-white border-green-600'
                    }`}>
                      <p className={`text-lg font-bold flex items-center justify-center gap-2 ${
                        isDarkTheme ? 'text-green-300' : 'text-green-800'
                      }`}>
                        <span className="w-3 h-3 bg-green-600 rounded-full animate-pulse"></span>
                        Detection Confidence: {(diseaseDetected.confidence * 100).toFixed(2)}%
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right Column - Tips and Action */}
                <div className="space-y-6">
                  <div className={`rounded-2xl p-8 border-2 shadow-lg ${
                    isDarkTheme
                      ? 'bg-white/10 backdrop-blur-sm border-green-400/50'
                      : 'bg-gradient-to-br from-green-50 to-green-100 border-green-800'
                  }`}>
                    <div className="flex items-center justify-center mb-6">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-md mr-4 ${
                        isDarkTheme ? 'bg-green-600' : 'bg-green-800'
                      }`}>
                        <CheckCircle className="w-6 h-6 text-white" />
                      </div>
                      <h3 className={`text-2xl font-bold ${
                        isDarkTheme ? 'text-white' : 'text-green-800'
                      }`}>
                        Tips for Better Results
                      </h3>
                    </div>

                    <div className="space-y-4">
                      {[
                        { icon: "📸", title: "Clear Image", desc: "Upload a clear, well-lit image of a plant leaf" },
                        { icon: "🎯", title: "Proper Framing", desc: "Make sure the leaf fills most of the frame" },
                        { icon: "✨", title: "Good Quality", desc: "Avoid blurry or dark images" },
                        { icon: "🍃", title: "Single Focus", desc: "Focus on a single leaf for best results" }
                      ].map((tip, index) => (
                        <div key={index} className={`flex items-start gap-4 p-4 rounded-xl border-2 shadow-md hover:shadow-lg transition-all duration-300 ${
                          isDarkTheme
                            ? 'bg-white/10 border-green-400/50'
                            : 'bg-white border-green-600'
                        }`}>
                          <div className="w-12 h-12 bg-gradient-to-br from-green-700 to-green-800 rounded-full flex items-center justify-center flex-shrink-0 shadow-md">
                            <span className="text-lg">{tip.icon}</span>
                          </div>
                          <div>
                            <h4 className={`text-lg font-bold mb-1 ${
                              isDarkTheme ? 'text-green-300' : 'text-green-800'
                            }`}>{tip.title}</h4>
                            <p className={`font-medium text-sm leading-relaxed ${
                              isDarkTheme ? 'text-gray-300' : 'text-gray-700'
                            }`}>{tip.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="text-center">
                    <button
                      onClick={() => {
                        setShowResult(false);
                        setDiseaseDetected(null);
                        setImage(null);
                        setImagePreview(null);
                      }}
                      className="bg-gradient-to-r from-green-700 to-green-800 hover:from-green-800 hover:to-green-900 text-white px-10 py-4 rounded-full font-bold text-xl shadow-xl transition-all duration-300 transform hover:scale-105 border-2 border-green-900"
                    >
                      <span className="flex items-center gap-3">
                        <span className="text-2xl">📷</span>
                        Try Again with New Image
                        <span className="text-lg">→</span>
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Normal UI for valid plant detections */
            <div className={`w-full max-w-[95rem] mt-10 p-12 rounded-3xl border-4 shadow-lg space-y-4 animate-fade-in ${
              isDarkTheme
                ? 'bg-white/10 backdrop-blur-md border-green-400/50'
                : 'bg-white border-green-500'
            }`}>
              <h2 className={`text-3xl font-bold text-center mb-8 ${
                isDarkTheme ? 'text-white' : 'text-green-700'
              }`}>Disease Prediction Result</h2>
              <div className={`space-y-4 text-lg ${
                isDarkTheme ? 'text-gray-200' : 'text-gray-900'
              }`}>
                <p className="flex items-center gap-3"><Leaf className="text-yellow-600 w-6 h-6" /><strong>Crop:</strong> {diseaseDetected.crop}</p>
                <hr className={isDarkTheme ? 'border-gray-600' : 'border-gray-300'} />
                <p className="flex items-center gap-3"><ShieldCheck className="text-red-500 w-6 h-6" /><strong>Disease:</strong> {diseaseDetected.disease}</p>
                <hr className={isDarkTheme ? 'border-gray-600' : 'border-gray-300'} />
                <p className="flex items-center gap-3"><AlertTriangle className="text-blue-500 w-6 h-6" /><strong>Cause:</strong> {diseaseDetected.cause}</p>
                <hr className={isDarkTheme ? 'border-gray-600' : 'border-gray-300'} />
                <p className="flex items-center gap-3"><CheckCircle className="text-green-600 w-6 h-6" /><strong>Cure:</strong> {diseaseDetected.cure}</p>
                <hr className={isDarkTheme ? 'border-gray-600' : 'border-gray-300'} />
                <p className="flex items-center gap-3"><Loader2 className="text-purple-600 w-6 h-6" /><strong>Confidence:</strong> {(diseaseDetected.confidence * 100).toFixed(2)}%</p>
              </div>

              <button
                onClick={() => setShowSoilCard(true)}
                className={`mt-8 w-full flex items-center justify-center gap-3 px-6 py-4 rounded-full text-white text-lg font-bold shadow transition-colors ${
                  isDarkTheme
                    ? 'bg-blue-500 hover:bg-blue-600'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                <SatelliteDish className="w-6 h-6" /> Run Soil Analysis (IoT)
              </button>
            </div>
          )}
        </>
      )}

      {showSoilCard && isSoilAnalysisAvailable(diseaseDetected?.class) && (
        <div className="w-full mt-10">
          <SoilAnalysis predictedClass={diseaseDetected?.class} predictionId={predictionId} />
        </div>
      )}

      {showToast && (
        <div className="fixed bottom-5 right-5 bg-green-600 text-white px-4 py-2 rounded-xl shadow-lg">
          ✅ Prediction completed successfully!
        </div>
      )}
    </div>
  );
};

export default Upload;
