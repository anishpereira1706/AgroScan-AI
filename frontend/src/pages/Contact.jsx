import React, { useState, useEffect } from "react";
import { 
  Mail, 
  Phone, 
  MapPin, 
  Send, 
  User, 
  MessageSquare, 
  CheckCircle, 
  XCircle,
  Clock,
  MessageCircle
} from "lucide-react";
import axios from "axios";
import { useTheme } from "../contexts/ThemeContext";

const Contact = () => {
  const { isDarkTheme } = useTheme();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: ""
  });
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [myMessages, setMyMessages] = useState([]);
  const [showMyMessages, setShowMyMessages] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    checkLoginStatus();
  }, []);

  const checkLoginStatus = async () => {
    try {
      const response = await axios.get("http://localhost:5000/auth/check", {
        withCredentials: true
      });
      setIsLoggedIn(response.data.loggedIn);
      if (response.data.loggedIn) {
        // Get user details to pre-fill form
        const userResponse = await axios.get("http://localhost:5000/auth/user-details", {
          withCredentials: true
        });

        setFormData(prev => ({
          ...prev,
          name: response.data.full_name || "",
          email: userResponse.data.email || ""
        }));
      }
    } catch (error) {
      console.error("Error checking login status:", error);
    }
  };

  const fetchMyMessages = async () => {
    try {
      const response = await axios.get("http://localhost:5000/contact/my-messages", {
        withCredentials: true
      });
      setMyMessages(response.data.messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setShowError(false);

    try {
      const response = await axios.post(
        "http://localhost:5000/contact/submit",
        formData,
        { withCredentials: true }
      );

      if (response.data.success) {
        setShowSuccess(true);
        setFormData({
          name: isLoggedIn ? formData.name : "",
          email: isLoggedIn ? formData.email : "",
          phone: "",
          subject: "",
          message: ""
        });
        setTimeout(() => setShowSuccess(false), 5000);
      }
    } catch (error) {
      setShowError(true);
      setErrorMessage(error.response?.data?.message || "Failed to send message");
      setTimeout(() => setShowError(false), 5000);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "unread": return isDarkTheme ? "text-yellow-300" : "text-yellow-600";
      case "read": return isDarkTheme ? "text-blue-300" : "text-blue-600";
      case "replied": return isDarkTheme ? "text-green-300" : "text-green-600";
      case "closed": return isDarkTheme ? "text-gray-400" : "text-gray-600";
      default: return isDarkTheme ? "text-gray-300" : "text-gray-600";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "unread": return <Clock className="w-4 h-4" />;
      case "read": return <Mail className="w-4 h-4" />;
      case "replied": return <CheckCircle className="w-4 h-4" />;
      case "closed": return <XCircle className="w-4 h-4" />;
      default: return <MessageCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className={`w-full py-20 px-6 ${
      isDarkTheme
        ? 'bg-gradient-to-br from-slate-900 via-green-900 to-emerald-900'
        : 'bg-gradient-to-br from-green-300 via-blue-100 to-blue-300'
    }`}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className={`text-4xl md:text-5xl font-extrabold mb-6 ${
            isDarkTheme ? 'text-white' : 'text-green-800'
          }`}>
            📞 Contact Us
          </h1>
          <p className={`text-xl max-w-3xl mx-auto leading-relaxed ${
            isDarkTheme ? 'text-gray-300' : 'text-gray-800'
          }`}>
            Have questions about AgroScan AI? Need technical support? Want to provide feedback? 
            We're here to help! Reach out to us and we'll get back to you as soon as possible.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <div className={`backdrop-blur-sm p-8 rounded-2xl shadow-lg border-2 ${
            isDarkTheme 
              ? 'bg-white/10 border-green-400/50' 
              : 'bg-white/50 border-green-200'
          }`}>
            <h2 className={`text-2xl font-bold mb-6 ${
              isDarkTheme ? 'text-white' : 'text-green-800'
            }`}>
              Send us a Message
            </h2>

            {/* Success Message */}
            {showSuccess && (
              <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Message sent successfully! We'll get back to you soon.
              </div>
            )}

            {/* Error Message */}
            {showError && (
              <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg flex items-center gap-2">
                <XCircle className="w-5 h-5" />
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative">
                  <input
                    type="text"
                    name="name"
                    placeholder="Full Name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border focus:ring-2 focus:ring-green-400 outline-none ${
                      isDarkTheme 
                        ? 'border-gray-600 bg-white/20 text-white placeholder-gray-300' 
                        : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500'
                    }`}
                  />
                  <User className={`absolute left-3 top-3 w-5 h-5 ${
                    isDarkTheme ? 'text-gray-300' : 'text-gray-400'
                  }`} />
                </div>

                <div className="relative">
                  <input
                    type="email"
                    name="email"
                    placeholder="Email Address"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border focus:ring-2 focus:ring-green-400 outline-none ${
                      isDarkTheme 
                        ? 'border-gray-600 bg-white/20 text-white placeholder-gray-300' 
                        : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500'
                    }`}
                  />
                  <Mail className={`absolute left-3 top-3 w-5 h-5 ${
                    isDarkTheme ? 'text-gray-300' : 'text-gray-400'
                  }`} />
                </div>
              </div>

              <div className="relative">
                <input
                  type="tel"
                  name="phone"
                  placeholder="Phone Number (Optional)"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className={`w-full pl-10 pr-4 py-3 rounded-xl border focus:ring-2 focus:ring-green-400 outline-none ${
                    isDarkTheme 
                      ? 'border-gray-600 bg-white/20 text-white placeholder-gray-300' 
                      : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500'
                  }`}
                />
                <Phone className={`absolute left-3 top-3 w-5 h-5 ${
                  isDarkTheme ? 'text-gray-300' : 'text-gray-400'
                }`} />
              </div>

              <div className="relative">
                <input
                  type="text"
                  name="subject"
                  placeholder="Subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  required
                  className={`w-full pl-10 pr-4 py-3 rounded-xl border focus:ring-2 focus:ring-green-400 outline-none ${
                    isDarkTheme 
                      ? 'border-gray-600 bg-white/20 text-white placeholder-gray-300' 
                      : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500'
                  }`}
                />
                <MessageSquare className={`absolute left-3 top-3 w-5 h-5 ${
                  isDarkTheme ? 'text-gray-300' : 'text-gray-400'
                }`} />
              </div>

              <div className="relative">
                <textarea
                  name="message"
                  placeholder="Your Message"
                  value={formData.message}
                  onChange={handleInputChange}
                  required
                  rows="5"
                  className={`w-full pl-4 pr-4 py-3 rounded-xl border focus:ring-2 focus:ring-green-400 outline-none resize-none ${
                    isDarkTheme 
                      ? 'border-gray-600 bg-white/20 text-white placeholder-gray-300' 
                      : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500'
                  }`}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-3 px-6 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
                  loading
                    ? 'bg-gray-400 cursor-not-allowed'
                    : isDarkTheme
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-green-600 hover:bg-green-700 text-white'
                }`}
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Send Message
                  </>
                )}
              </button>
            </form>

            {/* My Messages Button for Logged In Users */}
            {isLoggedIn && (
              <div className="mt-6 pt-6 border-t border-gray-300">
                <button
                  onClick={() => {
                    setShowMyMessages(!showMyMessages);
                    if (!showMyMessages) fetchMyMessages();
                  }}
                  className={`w-full py-2 px-4 rounded-lg font-medium transition-all duration-300 ${
                    isDarkTheme
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  {showMyMessages ? 'Hide My Messages' : 'View My Messages'}
                </button>
              </div>
            )}
          </div>

          {/* Contact Information */}
          <div className="space-y-6">
            {/* Contact Details */}
            <div className={`backdrop-blur-sm p-8 rounded-2xl shadow-lg border-2 ${
              isDarkTheme
                ? 'bg-white/10 border-blue-400/50'
                : 'bg-white/50 border-blue-200'
            }`}>
              <h2 className={`text-2xl font-bold mb-6 ${
                isDarkTheme ? 'text-white' : 'text-blue-800'
              }`}>
                Get in Touch
              </h2>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-full ${
                    isDarkTheme ? 'bg-green-600' : 'bg-green-100'
                  }`}>
                    <Mail className={`w-6 h-6 ${
                      isDarkTheme ? 'text-white' : 'text-green-600'
                    }`} />
                  </div>
                  <div className="flex-1">
                    <h3 className={`font-semibold text-lg mb-1 ${
                      isDarkTheme ? 'text-white' : 'text-gray-800'
                    }`}>Email Support</h3>
                    <p className={`mb-2 ${isDarkTheme ? 'text-gray-300' : 'text-gray-600'}`}>
                      anishpereira2002@gmail.com
                    </p>
                    <p className={`text-sm ${isDarkTheme ? 'text-gray-400' : 'text-gray-500'}`}>
                      Best for detailed inquiries and technical support
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-full ${
                    isDarkTheme ? 'bg-blue-600' : 'bg-blue-100'
                  }`}>
                    <Phone className={`w-6 h-6 ${
                      isDarkTheme ? 'text-white' : 'text-blue-600'
                    }`} />
                  </div>
                  <div className="flex-1">
                    <h3 className={`font-semibold text-lg mb-1 ${
                      isDarkTheme ? 'text-white' : 'text-gray-800'
                    }`}>Phone Support</h3>
                    <p className={`mb-2 ${isDarkTheme ? 'text-gray-300' : 'text-gray-600'}`}>
                      +91 9632371841
                    </p>
                    <p className={`text-sm ${isDarkTheme ? 'text-gray-400' : 'text-gray-500'}`}>
                      For urgent matters and quick assistance
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-full ${
                    isDarkTheme ? 'bg-purple-600' : 'bg-purple-100'
                  }`}>
                    <MapPin className={`w-6 h-6 ${
                      isDarkTheme ? 'text-white' : 'text-purple-600'
                    }`} />
                  </div>
                  <div className="flex-1">
                    <h3 className={`font-semibold text-lg mb-1 ${
                      isDarkTheme ? 'text-white' : 'text-gray-800'
                    }`}>Location</h3>
                    <p className={`mb-2 ${isDarkTheme ? 'text-gray-300' : 'text-gray-600'}`}>
                      Mangalore, Karnataka<br />
                      India
                    </p>
                    <p className={`text-sm ${isDarkTheme ? 'text-gray-400' : 'text-gray-500'}`}>
                      Serving farmers across India and beyond
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Info */}
            <div className={`backdrop-blur-sm p-8 rounded-2xl shadow-lg border-2 ${
              isDarkTheme
                ? 'bg-white/10 border-purple-400/50'
                : 'bg-white/50 border-purple-200'
            }`}>
              <h2 className={`text-2xl font-bold mb-6 ${
                isDarkTheme ? 'text-white' : 'text-purple-800'
              }`}>
                Why Contact Us?
              </h2>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${
                    isDarkTheme ? 'bg-green-400' : 'bg-green-500'
                  }`}></div>
                  <span className={isDarkTheme ? 'text-gray-300' : 'text-gray-700'}>
                    Technical Support & Bug Reports
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${
                    isDarkTheme ? 'bg-blue-400' : 'bg-blue-500'
                  }`}></div>
                  <span className={isDarkTheme ? 'text-gray-300' : 'text-gray-700'}>
                    Feature Requests & Suggestions
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${
                    isDarkTheme ? 'bg-orange-400' : 'bg-orange-500'
                  }`}></div>
                  <span className={isDarkTheme ? 'text-gray-300' : 'text-gray-700'}>
                    General Inquiries & Feedback
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${
                    isDarkTheme ? 'bg-purple-400' : 'bg-purple-500'
                  }`}></div>
                  <span className={isDarkTheme ? 'text-gray-300' : 'text-gray-700'}>
                    Partnership & Collaboration
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* My Messages Section */}
        {isLoggedIn && showMyMessages && (
          <div className={`mt-12 backdrop-blur-sm p-8 rounded-2xl shadow-lg border-2 ${
            isDarkTheme 
              ? 'bg-white/10 border-purple-400/50' 
              : 'bg-white/50 border-purple-200'
          }`}>
            <h2 className={`text-2xl font-bold mb-6 ${
              isDarkTheme ? 'text-white' : 'text-purple-800'
            }`}>
              My Messages
            </h2>
            
            {myMessages.length === 0 ? (
              <p className={`text-center py-8 ${
                isDarkTheme ? 'text-gray-300' : 'text-gray-600'
              }`}>
                No messages found. Send your first message above!
              </p>
            ) : (
              <div className="space-y-4">
                {myMessages.map((message) => (
                  <div key={message._id} className={`p-6 rounded-lg border ${
                    isDarkTheme 
                      ? 'bg-white/5 border-gray-600' 
                      : 'bg-white/70 border-gray-200'
                  }`}>
                    <div className="flex justify-between items-start mb-3">
                      <h3 className={`font-semibold text-lg ${
                        isDarkTheme ? 'text-white' : 'text-gray-800'
                      }`}>
                        {message.subject}
                      </h3>
                      <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(message.status)}`}>
                        {getStatusIcon(message.status)}
                        {message.status.charAt(0).toUpperCase() + message.status.slice(1)}
                      </div>
                    </div>
                    
                    <p className={`mb-3 ${
                      isDarkTheme ? 'text-gray-300' : 'text-gray-600'
                    }`}>
                      {message.message}
                    </p>
                    
                    <div className={`text-sm ${
                      isDarkTheme ? 'text-gray-400' : 'text-gray-500'
                    }`}>
                      Sent: {message.timestamp}
                    </div>
                    
                    {message.admin_reply && (
                      <div className={`mt-4 p-4 rounded-lg ${
                        isDarkTheme ? 'bg-green-900/30' : 'bg-green-50'
                      }`}>
                        <h4 className={`font-semibold mb-2 ${
                          isDarkTheme ? 'text-green-300' : 'text-green-800'
                        }`}>
                          Admin Reply:
                        </h4>
                        <p className={isDarkTheme ? 'text-gray-300' : 'text-gray-700'}>
                          {message.admin_reply}
                        </p>
                        <div className={`text-sm mt-2 ${
                          isDarkTheme ? 'text-gray-400' : 'text-gray-500'
                        }`}>
                          Replied: {message.admin_reply_timestamp}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Contact;
