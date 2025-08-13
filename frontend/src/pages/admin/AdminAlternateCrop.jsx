import { useState, useEffect } from "react";
import axios from "axios";
import {
    Save,
    Loader2,
    XCircle,
    ChevronDown,
    ChevronRight,
    Trash2,
} from "lucide-react";

const AdminAlternateCrop = () => {
    const [crops, setCrops] = useState([]);
    const [open, setOpen] = useState({});
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState({ message: "", type: "" });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const res = await axios.get("http://localhost:5000/admin/alternate-crops", {
                withCredentials: true,
            });
            setCrops(res.data.data || []);
            const initialOpen = {};
            (res.data.data || []).forEach((_, idx) => {
                initialOpen[idx] = false;
            });
            setOpen(initialOpen);
        } catch (err) {
            showToast("Failed to fetch alternate crops ❌", "error");
        } finally {
            setLoading(false);
        }
    };

    const toggleDropdown = (index) => {
        setOpen((prev) => ({ ...prev, [index]: !prev[index] }));
    };

    const handleChange = (index, field, value) => {
        const updated = [...crops];
        if (field === "name" || field === "reason") {
            updated[index][field] = value;
        }
        setCrops(updated);
    };

    const handleConditionChange = (index, param, i, value) => {
        const updated = [...crops];
        updated[index].suitable_conditions[param][i] = parseFloat(value) || 0;
        setCrops(updated);
    };

    const saveData = async () => {
        setSaving(true);
        try {
            await axios.post(
                "http://localhost:5000/admin/alternate-crops",
                { data: crops },
                { withCredentials: true }
            );
            showToast("Saved successfully ✅", "success");
        } catch (err) {
            showToast("Failed to save ❌", "error");
        } finally {
            setSaving(false);
        }
    };

    const addNewCrop = () => {
        const newCrop = {
            name: "",
            suitable_conditions: {
                temperature: [0, 0],
                humidity: [0, 0],
                moisture: [0, 0],
                light: [0, 0],
            },
            reason: "",
        };
        setCrops([...crops, newCrop]);
        setOpen((prev) => ({ ...prev, [crops.length]: true }));
    };

    const deleteCrop = async (index) => {
        if (window.confirm(`Are you sure you want to delete "${crops[index].name || `Crop ${index + 1}`}"?`)) {
            // Create updated crops array
            const updatedCrops = crops.filter((_, i) => i !== index);

            // Create new open state for the remaining crops
            const newOpen = {};
            updatedCrops.forEach((_, i) => {
                newOpen[i] = false; // Close all accordions after deletion for simplicity
            });

            // Update state
            setCrops(updatedCrops);
            setOpen(newOpen);

            // Auto-save the changes to backend
            setSaving(true);
            try {
                await axios.post(
                    "http://localhost:5000/admin/alternate-crops",
                    { data: updatedCrops },
                    { withCredentials: true }
                );
                showToast(`Crop deleted and saved successfully ✅`, "success");
            } catch (err) {
                showToast("Crop deleted but failed to save to server ❌", "error");
                console.error("Save error:", err);
            } finally {
                setSaving(false);
            }
        }
    };

    const showToast = (message, type) => {
        setToast({ message, type });
        setTimeout(() => setToast({ message: "", type: "" }), 3000);
    };

    return (
        <div className="p-6 max-w-6xl mx-auto font-sans">
            <h2 className="text-3xl font-bold mb-8 text-center text-green-700">
                🌾 Manage Alternate Crop Suggestions
            </h2>

            {toast.message && (
                <div
                    className={`fixed top-5 right-5 px-4 py-2 rounded-md text-white shadow-md z-50 ${toast.type === "success" ? "bg-green-600" : "bg-red-500"
                        }`}
                >
                    {toast.type === "success" ? (
                        <Save className="inline mr-2" />
                    ) : (
                        <XCircle className="inline mr-2" />
                    )}
                    {toast.message}
                </div>
            )}

            {loading ? (
                <div className="flex justify-center items-center py-20">
                    <Loader2 className="animate-spin w-8 h-8 text-green-600" />
                    <span className="ml-2 text-gray-600">Loading crops...</span>
                </div>
            ) : crops && crops.length > 0 ? (
                crops.map((crop, index) => (
                <div
                    key={index}
                    className="border-2 border-green-500 rounded-xl mb-6 bg-white shadow-sm overflow-hidden"
                >
                    <div className="flex">
                        <button
                            onClick={() => toggleDropdown(index)}
                            className="flex-1 flex justify-between items-center px-6 py-4 bg-gray-100 hover:bg-gray-200 transition rounded-tl-xl"
                        >
                            <h3 className="text-xl font-semibold text-left truncate">
                                {crop.name || `Alternate Crop ${index + 1}`}
                            </h3>
                            {open[index] ? (
                                <ChevronDown size={24} />
                            ) : (
                                <ChevronRight size={24} />
                            )}
                        </button>
                        <button
                            onClick={() => deleteCrop(index)}
                            disabled={saving}
                            className="px-4 py-4 bg-red-500 hover:bg-red-600 text-white transition rounded-tr-xl flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Delete Crop"
                        >
                            {saving ? <Loader2 className="animate-spin" size={20} /> : <Trash2 size={20} />}
                        </button>
                    </div>

                    {open[index] && (
                        <div className="p-6 space-y-6">
                            <div>
                                <label className="block font-semibold mb-1">Crop Name</label>
                                <input
                                    type="text"
                                    value={crop.name}
                                    onChange={(e) => handleChange(index, "name", e.target.value)}
                                    className="w-full border rounded px-3 py-2"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                                {Object.entries(crop.suitable_conditions).map(([param, range]) => (
                                    <div key={param}>
                                        <label className="block font-medium mb-1 capitalize">
                                            {param}
                                        </label>
                                        <div className="flex gap-2">
                                            <input
                                                type="number"
                                                value={range[0]}
                                                onChange={(e) =>
                                                    handleConditionChange(index, param, 0, e.target.value)
                                                }
                                                className="w-1/2 border rounded px-2 py-1"
                                                placeholder="Min"
                                            />
                                            <input
                                                type="number"
                                                value={range[1]}
                                                onChange={(e) =>
                                                    handleConditionChange(index, param, 1, e.target.value)
                                                }
                                                className="w-1/2 border rounded px-2 py-1"
                                                placeholder="Max"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div>
                                <label className="block font-semibold mb-1">Reason</label>
                                <textarea
                                    value={crop.reason}
                                    onChange={(e) => handleChange(index, "reason", e.target.value)}
                                    className="w-full border rounded px-3 py-2"
                                    rows={3}
                                />
                            </div>
                        </div>
                    )}
                </div>
                ))
            ) : (
                <div className="text-center py-20">
                    <p className="text-gray-500 text-lg">No alternate crops found.</p>
                    <p className="text-gray-400 text-sm mt-2">Click "Add New Crop" to get started.</p>
                </div>
            )}

            <div className="text-center mt-6">
                <button
                    onClick={addNewCrop}
                    className="bg-blue-600 text-white px-6 py-2 rounded-full font-semibold hover:bg-blue-700 transition duration-300"
                >
                    ➕ Add New Crop
                </button>
            </div>

            <div className="text-center mt-10">
                <button
                    onClick={saveData}
                    disabled={saving}
                    className="bg-green-600 text-white px-6 py-3 rounded-full font-semibold hover:bg-green-700 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {saving ? (
                        <span className="flex items-center gap-2 justify-center">
                            <Loader2 className="animate-spin w-5 h-5" /> Saving...
                        </span>
                    ) : (
                        <span className="flex items-center gap-2 justify-center">
                            <Save size={18} /> Save Changes
                        </span>
                    )}
                </button>
            </div>
        </div>
    );
};

export default AdminAlternateCrop;
