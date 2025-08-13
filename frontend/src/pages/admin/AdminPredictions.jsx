// src/pages/admin/AdminPredictions.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Trash2, Loader2, Search } from "lucide-react";

const AdminPredictions = () => {
  const [predictions, setPredictions] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [query, setQuery] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetchPredictions();
  }, []);

  const fetchPredictions = async () => {
    try {
      const res = await axios.get("http://localhost:5000/admin/predictions", {
        withCredentials: true,
      });
      setPredictions(res.data.predictions);
      setFiltered(res.data.predictions);
    } catch (err) {
      console.error("Error fetching predictions", err);
    }
  };

  const handleSearch = (e) => {
    const val = e.target.value.toLowerCase();
    setQuery(val);
    setFiltered(
      predictions.filter(
        (p) =>
          p.username.toLowerCase().includes(val) ||
          p.full_name.toLowerCase().includes(val) ||
          p.crop.toLowerCase().includes(val) ||
          p.disease.toLowerCase().includes(val)
      )
    );
  };

  const handleDelete = async (id) => {
    const confirm = window.confirm("Are you sure you want to delete this prediction?");
    if (!confirm) return;

    setDeletingId(id);
    try {
      const res = await axios.delete(`http://localhost:5000/admin/predictions/${id}`, {
        withCredentials: true,
      });

      if (res.data.success) {
        setFiltered((prev) => prev.filter((p) => p.id !== id));
        setMsg("Prediction deleted successfully.");
      } else {
        setMsg(res.data.message || "Delete failed");
      }
    } catch (err) {
      console.error("Delete error", err);
      setMsg("Error deleting prediction");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="p-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Prediction History</h2>

      {msg && (
        <div className="mb-4 text-sm text-center px-4 py-2 bg-blue-100 text-blue-700 rounded-lg shadow-sm">
          {msg}
        </div>
      )}

      {/* Search */}
      <div className="mb-4 flex items-center gap-2">
        <Search size={18} className="text-gray-500" />
        <input
          type="text"
          value={query}
          onChange={handleSearch}
          placeholder="Search by name, username, crop or disease..."
          className="px-4 py-2 border border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-green-400 outline-none"
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border border-gray-200 rounded-lg shadow-sm bg-white">
          <thead className="bg-green-100 text-green-900">
            <tr>
              <th className="px-4 py-3 text-left">User</th>
              <th className="px-4 py-3 text-left">Crop</th>
              <th className="px-4 py-3 text-left">Disease</th>
              <th className="px-4 py-3 text-left">Confidence</th>
              <th className="px-4 py-3 text-left">Timestamp</th>
              <th className="px-4 py-3 text-left">Image</th>
              <th className="px-4 py-3 text-left">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((pred) => (
              <tr key={pred.id} className="border-t border-gray-200 hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-medium text-gray-700">
                  {pred.full_name} <br />
                  <span className="text-xs text-gray-500">({pred.username})</span>
                </td>
                <td className="px-4 py-3 text-sm text-green-700">{pred.crop}</td>
                <td className="px-4 py-3 text-sm text-red-700">{pred.disease}</td>
                <td className="px-4 py-3 text-sm">{pred.confidence}</td>
                <td className="px-4 py-3 text-sm">{pred.timestamp}</td>
                <td className="px-4 py-3">
                  <img
                    src={`http://localhost:5000/uploads/${pred.image_filename}`}
                    alt="prediction"
                    className="w-16 h-16 object-cover rounded shadow-sm border"
                  />
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleDelete(pred.id)}
                    disabled={deletingId === pred.id}
                    className="text-red-600 hover:text-red-800 flex items-center gap-1 font-medium"
                  >
                    {deletingId === pred.id ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Deleting
                      </>
                    ) : (
                      <>
                        <Trash2 size={16} />
                        Delete
                      </>
                    )}
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan="7" className="px-4 py-5 text-center text-gray-500">
                  No predictions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminPredictions;
