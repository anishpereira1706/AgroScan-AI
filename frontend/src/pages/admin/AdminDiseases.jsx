import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Pencil,
  Save,
  Loader2,
  ChevronDown,
  ChevronRight,
  Search,
} from "lucide-react";

const PreventionEditor = () => {
  const [data, setData] = useState([]);
  const [editing, setEditing] = useState({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    fetchPreventionData();
  }, []);

  const fetchPreventionData = async () => {
    try {
      const res = await axios.get("http://localhost:5000/admin/prevention", {
        withCredentials: true,
      });
      setData(res.data.data);
      setLoading(false);
    } catch (err) {
      setMessage("Failed to load prevention data.");
      setLoading(false);
    }
  };

  const grouped = data.reduce((acc, item) => {
    const parts = item.name.split("___");

    if (parts.length === 2) {
      const [crop, disease] = parts;
      if (!acc[crop]) acc[crop] = [];
      acc[crop].push({ ...item, disease });
    } else {
      if (!acc["Other"]) acc["Other"] = [];
      acc["Other"].push({ ...item, disease: item.name });
    }

    return acc;
  }, {});

  const handleEdit = (name) => {
    setEditing((prev) => ({ ...prev, [name]: true }));
  };

  const handleChange = (e, name, field) => {
    const newData = data.map((entry) =>
      entry.name === name ? { ...entry, [field]: e.target.value } : entry
    );
    setData(newData);
  };

  const handleSave = async (name, cause, cure) => {
    try {
      const res = await axios.put(
        "http://localhost:5000/admin/prevention/update",
        { name, cause, cure },
        { withCredentials: true }
      );
      if (res.data.success) {
        setMessage("✅ Saved successfully");
        setEditing((prev) => ({ ...prev, [name]: false }));
      } else {
        setMessage("❌ Save failed");
      }
    } catch (err) {
      setMessage("❌ Error while saving");
    }
  };

  const toggleExpand = (crop) => {
    setExpanded((prev) => ({
      ...prev,
      [crop]: !prev[crop],
    }));
  };

  const filteredGrouped = Object.entries(grouped).filter(([crop, diseases]) =>
    crop.toLowerCase().includes(search.toLowerCase()) ||
    diseases.some((d) => d.disease.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="p-6 bg-white min-h-screen">
      {/* Top header card */}
      <div className="bg-white border border-green-200 shadow-sm rounded-lg p-6 mb-6">
        <h1 className="text-3xl font-bold text-green-600 mb-2">Edit Crop Disease Cause & Cure</h1>
        <p className="text-sm text-gray-600">
          View and edit the cause and cure for plant diseases. Use the search bar or expand crops below.
        </p>
      </div>

      {/* Message */}
      {message && (
        <div className="mb-4 bg-green-50 text-green-700 px-4 py-2 rounded shadow text-sm border border-green-200">
          {message}
        </div>
      )}

      {/* Search */}
      <div className="relative w-full max-w-md mb-8">
        <input
          type="text"
          placeholder="Search crop or disease..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-3 pr-3 py-2 text-sm border border-green-300 rounded-lg shadow-sm focus:ring-1 focus:ring-green-400 focus:outline-none"
        />
      </div>

      {/* Grouped Crops */}
      <div className="space-y-8">
        {filteredGrouped.map(([crop, diseases]) => (
          <div key={crop} className="border border-green-200 rounded-lg shadow-sm p-4 bg-white">
            <button
              onClick={() => toggleExpand(crop)}
              className="flex items-center gap-2 text-lg font-semibold text-green-700 hover:underline mb-2"
            >
              {expanded[crop] ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
              {crop}
            </button>

            {expanded[crop] && (
              <div className="space-y-4 ml-4">
                {diseases.map((entry) => (
                  <div key={entry.name} className="border border-green-100 rounded-md p-4 bg-green-50">
                    <div className="text-sm font-medium text-green-700 mb-2">
                      <strong>Disease:</strong> {entry.disease}
                    </div>

                    <label className="block text-xs font-medium text-green-800 mb-1">Cause</label>
                    <textarea
                      className="w-full border border-green-300 rounded p-2 text-sm focus:ring-green-400"
                      rows={2}
                      value={entry.cause}
                      onChange={(e) => handleChange(e, entry.name, "cause")}
                      disabled={!editing[entry.name]}
                    />

                    <label className="block text-xs font-medium text-green-800 mt-3 mb-1">Cure</label>
                    <textarea
                      className="w-full border border-green-300 rounded p-2 text-sm focus:ring-green-400"
                      rows={2}
                      value={entry.cure}
                      onChange={(e) => handleChange(e, entry.name, "cure")}
                      disabled={!editing[entry.name]}
                    />

                    <div className="flex gap-3 mt-3">
                      {editing[entry.name] ? (
                        <button
                          onClick={() => handleSave(entry.name, entry.cause, entry.cure)}
                          className="bg-green-600 text-white px-4 py-1 rounded hover:bg-green-700 text-sm flex items-center gap-2"
                        >
                          <Save size={16} /> Save
                        </button>
                      ) : (
                        <button
                          onClick={() => handleEdit(entry.name)}
                          className="bg-green-500 text-white px-4 py-1 rounded hover:bg-green-600 text-sm flex items-center gap-2"
                        >
                          <Pencil size={16} /> Edit
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>

  );
};

export default PreventionEditor;
