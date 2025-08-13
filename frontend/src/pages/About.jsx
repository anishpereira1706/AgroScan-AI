import React from "react";
import { Cpu, Leaf, ShieldCheck, Users, Target, Zap, Database, Wifi, BarChart3 } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";

const About = () => {
  const { isDarkTheme } = useTheme();

  return (
    <div className={`w-full py-20 px-6 flex flex-col items-center ${
      isDarkTheme
        ? 'bg-gradient-to-br from-slate-900 via-green-900 to-emerald-900 text-gray-200'
        : 'bg-gradient-to-br from-green-300 via-blue-100 to-blue-300 text-gray-900'
    }`}>
      {/* Heading */}
      <h1 className={`text-4xl md:text-5xl font-extrabold mb-10 text-center ${
        isDarkTheme ? 'text-white' : 'text-green-800'
      }`}>
        🌿 AgroScan AI <span className={isDarkTheme ? 'text-green-300' : 'text-blue-800'}>– Smart Crop Disease Detection And Soil Analysis System</span>
      </h1>

      {/* Description */}
      <p className={`text-xl max-w-4xl text-center mb-8 leading-relaxed ${
        isDarkTheme ? 'text-gray-300' : 'text-gray-800'
      }`}>
        AgroScan AI is an AI-powered crop disease detection platform that provides farmers with real-time diagnosis, prevention tips, and smart farming solutions using deep learning and image recognition.
      </p>

      {/* Key Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 w-full max-w-6xl mb-16">
        <div className={`backdrop-blur-sm p-8 rounded-2xl text-center shadow-lg border-2 transition-all duration-300 hover:shadow-xl ${
          isDarkTheme
            ? 'bg-white/10 border-green-400/50 hover:border-green-400'
            : 'bg-white/50 border-green-200 hover:border-green-400'
        }`}>
          <div className={`text-4xl font-bold mb-2 ${
            isDarkTheme ? 'text-green-300' : 'text-green-800'
          }`}>39+</div>
          <div className={`text-lg font-semibold ${
            isDarkTheme ? 'text-gray-300' : 'text-gray-700'
          }`}>Disease Types</div>
        </div>
        <div className={`backdrop-blur-sm p-8 rounded-2xl text-center shadow-lg border-2 transition-all duration-300 hover:shadow-xl ${
          isDarkTheme
            ? 'bg-white/10 border-blue-400/50 hover:border-blue-400'
            : 'bg-white/50 border-blue-200 hover:border-blue-400'
        }`}>
          <div className={`text-4xl font-bold mb-2 ${
            isDarkTheme ? 'text-blue-300' : 'text-blue-800'
          }`}>95%+</div>
          <div className={`text-lg font-semibold ${
            isDarkTheme ? 'text-gray-300' : 'text-gray-700'
          }`}>Accuracy Rate</div>
        </div>
        <div className={`backdrop-blur-sm p-8 rounded-2xl text-center shadow-lg border-2 transition-all duration-300 hover:shadow-xl ${
          isDarkTheme
            ? 'bg-white/10 border-purple-400/50 hover:border-purple-400'
            : 'bg-white/50 border-purple-200 hover:border-purple-400'
        }`}>
          <div className={`text-4xl font-bold mb-2 ${
            isDarkTheme ? 'text-purple-300' : 'text-purple-800'
          }`}>IoT</div>
          <div className={`text-lg font-semibold ${
            isDarkTheme ? 'text-gray-300' : 'text-gray-700'
          }`}>Soil Analysis</div>
        </div>
        <div className={`backdrop-blur-sm p-8 rounded-2xl text-center shadow-lg border-2 transition-all duration-300 hover:shadow-xl ${
          isDarkTheme
            ? 'bg-white/10 border-orange-400/50 hover:border-orange-400'
            : 'bg-white/50 border-orange-200 hover:border-orange-400'
        }`}>
          <div className={`text-4xl font-bold mb-2 ${
            isDarkTheme ? 'text-orange-300' : 'text-orange-800'
          }`}>24/7</div>
          <div className={`text-lg font-semibold ${
            isDarkTheme ? 'text-gray-300' : 'text-gray-700'
          }`}>Availability</div>
        </div>
      </div>

      {/* Feature Sections */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10 w-full max-w-7xl">
        <div className={`backdrop-blur-sm p-10 rounded-2xl shadow-lg text-center hover:shadow-xl transition-all duration-300 border-2 hover:-translate-y-2 ${
          isDarkTheme
            ? 'bg-white/10 border-green-400/50 hover:border-green-400'
            : 'bg-white/50 border-green-200 hover:border-green-400'
        }`}>
          <Leaf className={`w-16 h-16 mx-auto mb-6 ${
            isDarkTheme ? 'text-green-400' : 'text-green-700'
          }`} />
          <h3 className={`text-2xl font-bold mb-4 ${
            isDarkTheme ? 'text-green-300' : 'text-green-800'
          }`}>Our Vision</h3>
          <p className={`text-lg leading-relaxed ${
            isDarkTheme ? 'text-gray-300' : 'text-gray-900'
          }`}>
            To revolutionize agriculture by providing AI-powered tools that enhance crop monitoring, protect harvests, and promote sustainability.
          </p>
        </div>

        <div className={`backdrop-blur-sm p-10 rounded-2xl shadow-lg text-center hover:shadow-xl transition-all duration-300 border-2 hover:-translate-y-2 ${
          isDarkTheme
            ? 'bg-white/10 border-blue-400/50 hover:border-blue-400'
            : 'bg-white/50 border-blue-200 hover:border-blue-400'
        }`}>
          <Cpu className={`w-16 h-16 mx-auto mb-6 ${
            isDarkTheme ? 'text-blue-400' : 'text-blue-700'
          }`} />
          <h3 className={`text-2xl font-bold mb-4 ${
            isDarkTheme ? 'text-blue-300' : 'text-blue-800'
          }`}>AI Technology</h3>
          <p className={`text-lg leading-relaxed ${
            isDarkTheme ? 'text-gray-300' : 'text-gray-900'
          }`}>
            Built using EfficientNetB0 and computer vision, AgroScan AI classifies 39 diseases from crop images with high accuracy and speed.
          </p>
        </div>

        <div className={`backdrop-blur-sm p-10 rounded-2xl shadow-lg text-center hover:shadow-xl transition-all duration-300 border-2 hover:-translate-y-2 ${
          isDarkTheme
            ? 'bg-white/10 border-purple-400/50 hover:border-purple-400'
            : 'bg-white/50 border-purple-200 hover:border-purple-400'
        }`}>
          <ShieldCheck className={`w-16 h-16 mx-auto mb-6 ${
            isDarkTheme ? 'text-purple-400' : 'text-purple-700'
          }`} />
          <h3 className={`text-2xl font-bold mb-4 ${
            isDarkTheme ? 'text-purple-300' : 'text-purple-800'
          }`}>Impact & Prevention</h3>
          <p className={`text-lg leading-relaxed ${
            isDarkTheme ? 'text-gray-300' : 'text-gray-900'
          }`}>
            The app not only detects disease but offers prevention tips and cures to help farmers take immediate, informed action in the field.
          </p>
        </div>
      </div>

      {/* Key Features Section */}
      <div className="w-full max-w-8xl mt-20">
        <h2 className={`text-4xl font-bold text-center mb-12 ${
          isDarkTheme ? 'text-white' : 'text-green-800'
        }`}>Key Features & Capabilities</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className={`backdrop-blur-sm p-10 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border-2 hover:-translate-y-1 ${
            isDarkTheme
              ? 'bg-white/10 border-green-400/50 hover:border-green-400'
              : 'bg-white/50 border-green-200 hover:border-green-400'
          }`}>
            <Database className={`w-12 h-12 mb-5 ${
              isDarkTheme ? 'text-green-400' : 'text-green-700'
            }`} />
            <h4 className={`text-xl font-semibold mb-4 ${
              isDarkTheme ? 'text-green-300' : 'text-green-800'
            }`}>Comprehensive Disease Database</h4>
            <p className={`text-base leading-relaxed ${
              isDarkTheme ? 'text-gray-300' : 'text-gray-800'
            }`}>
              Covers 39 different plant diseases across multiple crop types including tomato, potato, corn, apple, and more with detailed cause and cure information.
            </p>
          </div>

          <div className={`backdrop-blur-sm p-10 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border-2 hover:-translate-y-1 ${
            isDarkTheme
              ? 'bg-white/10 border-blue-400/50 hover:border-blue-400'
              : 'bg-white/50 border-blue-200 hover:border-blue-400'
          }`}>
            <Wifi className={`w-12 h-12 mb-5 ${
              isDarkTheme ? 'text-blue-400' : 'text-blue-700'
            }`} />
            <h4 className={`text-xl font-semibold mb-4 ${
              isDarkTheme ? 'text-blue-300' : 'text-blue-800'
            }`}>IoT Soil Analysis</h4>
            <p className={`text-base leading-relaxed ${
              isDarkTheme ? 'text-gray-300' : 'text-gray-800'
            }`}>
              Real-time soil monitoring using ESP32 sensors for temperature, humidity, moisture, and light levels with smart crop recommendations.
            </p>
          </div>

          <div className={`backdrop-blur-sm p-10 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border-2 hover:-translate-y-1 ${
            isDarkTheme
              ? 'bg-white/10 border-purple-400/50 hover:border-purple-400'
              : 'bg-white/50 border-purple-200 hover:border-purple-400'
          }`}>
            <BarChart3 className={`w-12 h-12 mb-5 ${
              isDarkTheme ? 'text-purple-400' : 'text-purple-700'
            }`} />
            <h4 className={`text-xl font-semibold mb-4 ${
              isDarkTheme ? 'text-purple-300' : 'text-purple-800'
            }`}>Prediction History</h4>
            <p className={`text-base leading-relaxed ${
              isDarkTheme ? 'text-gray-300' : 'text-gray-800'
            }`}>
              Track all your disease detections and soil analysis results with detailed history and progress monitoring for better farm management.
            </p>
          </div>

          <div className={`backdrop-blur-sm p-10 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border-2 hover:-translate-y-1 ${
            isDarkTheme
              ? 'bg-white/10 border-orange-400/50 hover:border-orange-400'
              : 'bg-white/50 border-orange-200 hover:border-orange-400'
          }`}>
            <Zap className={`w-12 h-12 mb-5 ${
              isDarkTheme ? 'text-orange-400' : 'text-orange-700'
            }`} />
            <h4 className={`text-xl font-semibold mb-4 ${
              isDarkTheme ? 'text-orange-300' : 'text-orange-800'
            }`}>Instant Results</h4>
            <p className={`text-base leading-relaxed ${
              isDarkTheme ? 'text-gray-300' : 'text-gray-800'
            }`}>
              Get disease detection results in seconds with confidence scores and immediate access to treatment recommendations and prevention strategies.
            </p>
          </div>

          <div className={`backdrop-blur-sm p-10 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border-2 hover:-translate-y-1 ${
            isDarkTheme
              ? 'bg-white/10 border-indigo-400/50 hover:border-indigo-400'
              : 'bg-white/50 border-indigo-200 hover:border-indigo-400'
          }`}>
            <Users className={`w-12 h-12 mb-5 ${
              isDarkTheme ? 'text-indigo-400' : 'text-indigo-700'
            }`} />
            <h4 className={`text-xl font-semibold mb-4 ${
              isDarkTheme ? 'text-indigo-300' : 'text-indigo-800'
            }`}>User Management</h4>
            <p className={`text-base leading-relaxed ${
              isDarkTheme ? 'text-gray-300' : 'text-gray-800'
            }`}>
              Secure user accounts with personalized dashboards, admin controls, and comprehensive user activity tracking for better service delivery.
            </p>
          </div>

          <div className={`backdrop-blur-sm p-10 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border-2 hover:-translate-y-1 ${
            isDarkTheme
              ? 'bg-white/10 border-red-400/50 hover:border-red-400'
              : 'bg-white/50 border-red-200 hover:border-red-400'
          }`}>
            <Target className={`w-12 h-12 mb-5 ${
              isDarkTheme ? 'text-red-400' : 'text-red-700'
            }`} />
            <h4 className={`text-xl font-semibold mb-4 ${
              isDarkTheme ? 'text-red-300' : 'text-red-800'
            }`}>Smart Recommendations</h4>
            <p className={`text-base leading-relaxed ${
              isDarkTheme ? 'text-gray-300' : 'text-gray-800'
            }`}>
              AI-powered alternate crop suggestions based on current soil conditions and environmental factors to optimize farming decisions.
            </p>
          </div>
        </div>
      </div>

      {/* Technology Stack Section */}
      <div className="w-full max-w-7xl mt-20">
        <h2 className={`text-4xl font-bold text-center mb-12 ${
          isDarkTheme ? 'text-white' : 'text-blue-800'
        }`}>Technology Stack</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className={`backdrop-blur-sm p-12 rounded-2xl shadow-lg border-2 transition-all duration-300 hover:shadow-xl ${
            isDarkTheme
              ? 'bg-white/10 border-green-400/50 hover:border-green-400'
              : 'bg-white/50 border-green-200 hover:border-green-400'
          }`}>
            <h4 className={`text-2xl font-semibold mb-8 ${
              isDarkTheme ? 'text-green-300' : 'text-green-800'
            }`}>Backend & AI</h4>
            <ul className={`text-lg space-y-4 ${
              isDarkTheme ? 'text-gray-300' : 'text-gray-800'
            }`}>
              <li>• <strong>Flask:</strong> Python web framework for API development</li>
              <li>• <strong>TensorFlow/Keras:</strong> Deep learning model implementation</li>
              <li>• <strong>EfficientNetB0:</strong> State-of-the-art image classification</li>
              <li>• <strong>MongoDB:</strong> NoSQL database for data storage</li>
              <li>• <strong>NumPy:</strong> Numerical computing for array operations</li>
            </ul>
          </div>

          <div className={`backdrop-blur-sm p-12 rounded-2xl shadow-lg border-2 transition-all duration-300 hover:shadow-xl ${
            isDarkTheme
              ? 'bg-white/10 border-blue-400/50 hover:border-blue-400'
              : 'bg-white/50 border-blue-200 hover:border-blue-400'
          }`}>
            <h4 className={`text-2xl font-semibold mb-8 ${
              isDarkTheme ? 'text-blue-300' : 'text-blue-800'
            }`}>Frontend & IoT</h4>
            <ul className={`text-lg space-y-4 ${
              isDarkTheme ? 'text-gray-300' : 'text-gray-800'
            }`}>
              <li>• <strong>React:</strong> Modern JavaScript library for UI</li>
              <li>• <strong>Tailwind CSS:</strong> Utility-first CSS framework</li>
              <li>• <strong>Vite:</strong> Fast build tool and development server</li>
              <li>• <strong>ESP32:</strong> Microcontroller for IoT sensors</li>
              <li>• <strong>DHT11:</strong> Temperature and humidity sensing</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Mission Statement */}
      <div className="w-full max-w-6xl mt-20 text-center">
        <div className={`backdrop-blur-sm p-12 rounded-2xl shadow-lg border-2 transition-all duration-300 ${
          isDarkTheme
            ? 'bg-white/10 border-green-400/50 hover:border-green-400'
            : 'bg-white/50 border-green-200 hover:border-green-400'
        }`}>
          <h2 className={`text-4xl font-bold mb-8 ${
            isDarkTheme ? 'text-white' : 'text-green-800'
          }`}>Our Mission</h2>
          <p className={`text-xl leading-relaxed ${
            isDarkTheme ? 'text-gray-300' : 'text-gray-800'
          }`}>
            To empower farmers worldwide with cutting-edge AI technology that makes crop disease detection accessible, accurate, and actionable.
            We believe that by combining artificial intelligence with practical farming needs, we can help reduce crop losses, increase yields,
            and contribute to global food security while promoting sustainable agricultural practices.
          </p>
        </div>
      </div>
    </div>
  );
};

export default About;
