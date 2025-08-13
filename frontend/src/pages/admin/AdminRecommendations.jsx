import React, { useEffect, useState } from "react";
import axios from "axios";
import { ChevronDown, ChevronRight, Loader2, Save, XCircle } from "lucide-react";

const IotRecommendationEditor = () => {
  const [data, setData] = useState({});
  const [open, setOpen] = useState({});
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "" });

  useEffect(() => {
    fetchIotData();
  }, []);

  const fetchIotData = async () => {
    try {
      const res = await axios.get("http://localhost:5000/admin/iot-recommendation", {
        withCredentials: true,
      });
      setData(res.data.data);
      const initialOpen = Object.keys(res.data.data).reduce((acc, key) => {
        acc[key] = false;
        return acc;
      }, {});
      setOpen(initialOpen);
    } catch (err) {
      console.error("Error fetching IoT recommendation data", err);
      showToast("Error fetching data ❌", "error");
    }
  };

  const toggleDropdown = (key) => {
    setOpen((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleChange = (disease, section, field, value) => {
    setData((prev) => {
      const updated = { ...prev };
      if (section) {
        updated[disease][section][field] = value;
      } else {
        updated[disease][field] = value;
      }
      return updated;
    });
  };

  const handleRangeChange = (disease, section, field, index, value) => {
    setData((prev) => {
      const updated = { ...prev };
      updated[disease][section][field][index] = parseFloat(value) || 0;
      return updated;
    });
  };

  const handleNutrientChange = (disease, index, value) => {
    setData((prev) => {
      const updated = { ...prev };
      updated[disease].ideal_soil_profile.nutrient_requirements[index] = value;
      return updated;
    });
  };

  const saveChanges = async () => {
    setSaving(true);
    try {
      const res = await axios.post(
        "http://localhost:5000/admin/iot-recommendation",
        { data },
        { withCredentials: true }
      );
      showToast(res.data.message || "Saved successfully ✅", "success");
    } catch (err) {
      console.error("Save error", err);
      showToast("Error saving data ❌", "error");
    } finally {
      setSaving(false);
    }
  };

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: "", type: "" }), 3000);
  };

  // Toast classes: Solid green for success, red for error
  const toastClasses = toast.type === "success"
    ? "bg-green-600"
    : "bg-red-500";

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto relative min-h-screen font-sans bg-gray-50"> {/* Light neutral background */}
      <h2 className="text-4xl font-extrabold mb-10 text-gray-800 text-center tracking-tight">
        🌿 Manage Sensor Based Crop-Soil Recommendations
      </h2>

      {toast.message && (
        <div
          className={`fixed top-5 right-5 text-white px-6 py-3 rounded-lg shadow-md flex items-center gap-2 transform transition-transform duration-300 ease-out z-50 ${toastClasses}`}
        >
          {toast.type === "success" ? <Save size={20} /> : <XCircle size={20} />}
          <span>{toast.message}</span>
        </div>
      )}

      {Object.entries(data).length === 0 && (
        <div className="flex flex-col justify-center items-center h-96 bg-white rounded-xl shadow-sm border border-gray-200">
          <Loader2 className="animate-spin text-green-500 w-16 h-16 mb-4" /> {/* Green loader */}
          <p className="text-xl text-gray-600 font-medium">Loading recommendations...</p>
        </div>
      )}

      {Object.entries(data).map(([disease, info]) => (
        <div
          key={disease}
          className="mb-8 border-2 border-green-500 rounded-xl shadow-sm bg-white overflow-hidden
                     hover:shadow-md transition-all duration-300 ease-in-out" // Solid green border
        >
          <button
            onClick={() => toggleDropdown(disease)}
            className="w-full flex items-center justify-between px-6 py-4 bg-gray-50 text-gray-800
                       hover:bg-gray-100 transition-all duration-200 rounded-t-lg" // Neutral header for contrast
          >
            <h3 className="text-2xl font-bold tracking-wide">{disease}</h3>
            {open[disease] ? <ChevronDown size={24} /> : <ChevronRight size={24} />}
          </button>

          {open[disease] && (
            <div className="p-6 md:p-8 border-t border-gray-200 bg-white"> {/* Inside is plain white */}
              {/* General Advice */}
              <div className="mb-7 p-5 bg-white rounded-lg border border-gray-200">
                <label htmlFor={`${disease}-general-advice`} className="block text-lg font-semibold text-gray-800 mb-2">
                  General Advice
                </label>
                <textarea
                  id={`${disease}-general-advice`}
                  value={info.general_advice}
                  onChange={(e) => handleChange(disease, null, "general_advice", e.target.value)}
                  className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 text-gray-700 focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none transition duration-200 resize-y"
                  rows={4}
                  placeholder="Provide general advice for this disease..."
                />
              </div>

              {/* Optimal Conditions */}
              <div className="mb-7 p-5 bg-white rounded-lg border border-gray-200">
                <h4 className="text-lg font-semibold text-gray-800 mb-4">Optimal Conditions</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {Object.entries(info.optimal_conditions).map(([param, range]) => (
                    <div key={param}>
                      <label htmlFor={`${disease}-${param}-min`} className="block text-sm font-medium text-gray-700 capitalize mb-1">
                        {param.replace(/_/g, " ")} (Min/Max)
                      </label>
                      <div className="flex gap-3">
                        <input
                          id={`${disease}-${param}-min`}
                          type="number"
                          value={range[0]}
                          onChange={(e) => handleRangeChange(disease, "optimal_conditions", param, 0, e.target.value)}
                          className="w-1/2 border-2 border-gray-300 px-3 py-2 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none transition duration-200"
                          placeholder="Min"
                        />
                        <input
                          id={`${disease}-${param}-max`}
                          type="number"
                          value={range[1]}
                          onChange={(e) => handleRangeChange(disease, "optimal_conditions", param, 1, e.target.value)}
                          className="w-1/2 border-2 border-gray-300 px-3 py-2 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none transition duration-200"
                          placeholder="Max"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Improvement Recommendations */}
              <div className="mb-7 p-5 bg-white rounded-lg border border-gray-200">
                <h4 className="text-lg font-semibold text-gray-800 mb-4">Improvement Recommendations</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {Object.entries(info.improvement_recommendations).map(([param, advice]) => (
                    <div key={param}>
                      <label htmlFor={`${disease}-improvement-${param}`} className="block text-sm font-medium text-gray-700 capitalize mb-1">
                        {param.replace(/_/g, " ")}
                      </label>
                      <input
                        id={`${disease}-improvement-${param}`}
                        type="text"
                        value={advice}
                        onChange={(e) =>
                          handleChange(disease, "improvement_recommendations", param, e.target.value)
                        }
                        className="w-full border-2 border-gray-300 px-4 py-2 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none transition duration-200"
                        placeholder={`e.g., Increase ${param}`}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Ideal Soil Profile */}
              <div className="p-5 bg-white rounded-lg border border-gray-200">
                <h4 className="text-lg font-semibold text-gray-800 mb-4">Ideal Soil Profile</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {Object.entries(info.ideal_soil_profile).map(([field, value]) => {
                    if (field === "nutrient_requirements") {
                      return (
                        <div key={field} className="col-span-full">
                          <label className="block text-sm font-medium text-gray-700 mb-2">Nutrient Requirements</label>
                          <div className="flex flex-col gap-3">
                            {value.map((item, index) => (
                              <input
                                key={index}
                                type="text"
                                value={item}
                                onChange={(e) => handleNutrientChange(disease, index, e.target.value)}
                                className="border-2 border-gray-300 px-4 py-2 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none transition duration-200"
                                placeholder={`Nutrient ${index + 1}`}
                              />
                            ))}
                          </div>
                        </div>
                      );
                    } else {
                      return (
                        <div key={field}>
                          <label htmlFor={`${disease}-soil-${field}`} className="block text-sm font-medium text-gray-700 capitalize mb-1">
                            {field.replace(/_/g, " ")}
                          </label>
                          <input
                            id={`${disease}-soil-${field}`}
                            type="text"
                            value={value}
                            onChange={(e) =>
                              handleChange(disease, "ideal_soil_profile", field, e.target.value)
                            }
                            className="w-full border-2 border-gray-300 px-4 py-2 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none transition duration-200"
                            placeholder={`e.g., ${field.replace(/_/g, " ")} value`}
                          />
                        </div>
                      );
                    }
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      ))}

      {/* Save Button */}
      <div className="flex justify-center mt-12 pb-10">
        <button
          onClick={saveChanges}
          disabled={saving}
          className="bg-green-600 text-white px-10 py-4 rounded-full flex items-center gap-3 text-lg font-semibold
                     hover:bg-green-700 transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-1
                     disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-md"
        >
          {saving ? (
            <>
              <Loader2 className="animate-spin w-6 h-6" />
              Saving...
            </>
          ) : (
            <>
              <Save size={22} />
              Save All Changes
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default IotRecommendationEditor;