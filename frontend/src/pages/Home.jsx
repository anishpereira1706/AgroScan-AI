// src/pages/Home.jsx
import React, { useEffect, useState } from "react";
import Lottie from "lottie-react";
import { motion } from "framer-motion";
import axios from "axios";
import plantGrowAnimation from "../assets/plant-grow.json";
import { Link } from "react-router-dom";
import { UploadCloud, ShieldCheck, History, Wifi, Camera, Brain, Lightbulb, Database, ArrowRight, Zap } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";

const Home = () => {
  const [fullName, setFullName] = useState("Guest");
  const { isDarkTheme } = useTheme();

  useEffect(() => {
    const fetchFullName = async () => {
      try {
        const res = await axios.get("http://localhost:5000/auth/check", {
          withCredentials: true,
        });
        if (res.data.loggedIn) {
          setFullName(res.data.full_name || "User");
        }
      } catch (err) {
        console.error("Session check failed:", err);
      }
    };

    fetchFullName();
  }, []);

  return (
    <div className="px-6 pt-10 pb-20">

      {/* Hero Section */}
      <motion.div
        className="flex flex-col lg:flex-row items-center justify-between gap-10"
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: "easeOut" }}
      >
        <div className="text-center lg:text-left lg:w-1/2">
          <h1 className={`text-4xl sm:text-5xl font-extrabold mb-6 ${
            isDarkTheme ? 'text-white' : 'text-green-700'
          }`}>
            Welcome, <span className={isDarkTheme ? 'text-green-300' : 'text-green-900'}>{fullName}</span> 👋
          </h1>
          <p className={`text-lg mb-6 leading-relaxed ${
            isDarkTheme ? 'text-gray-200' : 'text-gray-700'
          }`}>
            AgroScan AI helps you detect plant diseases and offers prevention guidance powered by AI. Upload a leaf image and get instant insights to protect your crops.
          </p>
          <Link
            to="/upload"
            className={`inline-block px-8 py-4 rounded-full font-semibold text-lg shadow-xl transition duration-300 ease-in-out transform hover:scale-105 ${
              isDarkTheme
                ? 'bg-green-500 hover:bg-green-600 text-white'
                : 'bg-green-600 hover:bg-green-700 text-white'
            }`}
          >
            🌿 Get Started
          </Link>
        </div>

        <motion.div
          className="w-full max-w-md"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.3 }}
        >
          <Lottie animationData={plantGrowAnimation} loop />
        </motion.div>
      </motion.div>

      {/* ✨ Features Section */}
      <div className="mt-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          {
            icon: <UploadCloud size={26} />,
            title: "Smart Upload",
            desc: "Snap a photo of any plant leaf and get instant disease prediction.",
          },
          {
            icon: <ShieldCheck size={26} />,
            title: "Prevention Tips",
            desc: "Get AI-powered, scientifically verified prevention & cure tips.",
          },
          {
            icon: <History size={26} />,
            title: "Your History",
            desc: "Easily access all your past diagnosis history securely.",
          },
          {
            icon: <Wifi size={26} />,
            title: "IoT Support",
            desc: "Analyze soil quality & moisture with IoT integration.",
          },
        ].map((f, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * i }}
            className={`relative overflow-hidden rounded-2xl pt-5 pb-6 px-5 backdrop-blur-md hover:scale-105 hover:shadow-2xl transition-all duration-300 cursor-pointer ${
              isDarkTheme
                ? 'bg-white/10 border border-green-400/30 hover:bg-white/20'
                : 'bg-white/40 border border-green-200 hover:shadow-xl'
            }`}
          >
            <div className={`w-12 h-12 flex items-center justify-center rounded-full text-white mb-4 shadow-lg ${
              isDarkTheme
                ? 'bg-gradient-to-br from-green-400 to-green-600'
                : 'bg-gradient-to-br from-green-300 to-green-500'
            }`}>
              {f.icon}
            </div>
            <h4 className={`text-lg font-bold mb-1 ${
              isDarkTheme ? 'text-white' : 'text-green-800'
            }`}>{f.title}</h4>
            <p className={`text-sm leading-snug ${
              isDarkTheme ? 'text-gray-200' : 'text-gray-700'
            }`}>{f.desc}</p>
            <div className={`absolute bottom-0 left-0 w-full h-2 rounded-b-4xl ${
              isDarkTheme
                ? 'bg-gradient-to-r from-green-400 to-green-600'
                : 'bg-green-500'
            }`} />
          </motion.div>
        ))}
      </div>

      {/* 🌿 How It Works - Enhanced */}
      <div className="mt-20">
        <div className="text-center mb-12">
          <motion.h2
            className={`text-4xl font-bold mb-4 ${
              isDarkTheme ? 'text-white' : 'text-green-800'
            }`}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            🚀 How AgroScan AI Works
          </motion.h2>
          <motion.p
            className={`text-lg max-w-2xl mx-auto ${
              isDarkTheme ? 'text-gray-200' : 'text-gray-600'
            }`}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            Experience the power of AI-driven agriculture in 4 simple steps
          </motion.p>
        </div>

        <div className="relative">
          {/* Connection Lines */}
          <div className={`hidden md:block absolute top-1/2 left-0 right-0 h-1 rounded-full transform -translate-y-1/2 z-0 ${
            isDarkTheme
              ? 'bg-gradient-to-r from-green-400 via-green-500 to-green-600 opacity-60'
              : 'bg-gradient-to-r from-green-300 via-green-500 to-green-700'
          }`}></div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative z-10">
            {[
              {
                icon: <Camera className="w-8 h-8" />,
                title: "1. Capture Image",
                desc: "Take a clear photo of the affected plant leaf using your device camera or upload from gallery.",
                color: "from-blue-400 to-blue-600",
                bgColor: "bg-blue-50",
                borderColor: "border-blue-200"
              },
              {
                icon: <Brain className="w-8 h-8" />,
                title: "2. AI Analysis",
                desc: "Our advanced EfficientNetB0 model analyzes the image and identifies potential diseases with 95%+ accuracy.",
                color: "from-purple-400 to-purple-600",
                bgColor: "bg-purple-50",
                borderColor: "border-purple-200"
              },
              {
                icon: <Lightbulb className="w-8 h-8" />,
                title: "3. Get Solutions",
                desc: "Receive instant diagnosis with detailed cure recommendations, prevention tips, and treatment methods.",
                color: "from-orange-400 to-orange-600",
                bgColor: "bg-orange-50",
                borderColor: "border-orange-200"
              },
              {
                icon: <Zap className="w-8 h-8" />,
                title: "4. IoT Analysis",
                desc: "Run comprehensive soil analysis using IoT sensors and get alternate crop suggestions for optimal farming.",
                color: "from-green-400 to-green-600",
                bgColor: "bg-green-50",
                borderColor: "border-green-200"
              },
            ].map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.2, duration: 0.6 }}
                className={`relative backdrop-blur-md border-2 rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 group ${
                  isDarkTheme
                    ? 'bg-white/10 border-white/20 hover:bg-white/20'
                    : `${step.bgColor} ${step.borderColor} hover:shadow-lg`
                }`}
              >
                {/* Step Number Circle */}
                <div className={`absolute -top-4 left-1/2 transform -translate-x-1/2 w-8 h-8 bg-gradient-to-r ${step.color} rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg`}>
                  {i + 1}
                </div>

                {/* Icon */}
                <div className={`w-16 h-16 mx-auto mb-6 bg-gradient-to-r ${step.color} rounded-full flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  {step.icon}
                </div>

                {/* Content */}
                <h4 className={`text-xl font-bold mb-4 text-center ${
                  isDarkTheme ? 'text-white' : 'text-gray-800'
                }`}>{step.title}</h4>
                <p className={`text-center leading-relaxed ${
                  isDarkTheme ? 'text-gray-200' : 'text-gray-600'
                }`}>{step.desc}</p>


              </motion.div>
            ))}
          </div>
        </div>

        {/* Call to Action */}
        <motion.div
          className="text-center mt-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
        >
          <div className={`rounded-2xl p-8 shadow-2xl ${
            isDarkTheme
              ? 'bg-gradient-to-r from-green-600 to-emerald-600 border border-green-400/30'
              : 'bg-gradient-to-r from-green-500 to-green-700'
          }`}>
            <h3 className="text-2xl font-bold text-white mb-4">Ready to Protect Your Crops?</h3>
            <p className={`mb-6 text-lg ${
              isDarkTheme ? 'text-green-100' : 'text-green-100'
            }`}>Join thousands of farmers using AI to improve their harvest</p>
            <Link
              to="/upload"
              className="inline-flex items-center gap-3 bg-white text-green-700 px-8 py-4 rounded-full font-bold text-lg shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
            >
              <Camera className="w-6 h-6" />
              Start Your First Scan
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Home;
