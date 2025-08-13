// src/pages/AdminUsers.jsx

import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Trash2,
  Loader2,
  Search,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [msg, setMsg] = useState("");
  const [deletingUser, setDeletingUser] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://localhost:5000/admin/users", {
        params: search ? { search } : {},
        withCredentials: true,
      });
      setUsers(res.data.users || []);
    } catch (err) {
      console.error("Failed to fetch users", err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search]);

  const handleDelete = async (username) => {
    const confirmDelete = window.confirm(`Are you sure you want to delete "${username}"?`);
    if (!confirmDelete) return;

    try {
      setDeletingUser(username);
      const res = await axios.delete(`http://localhost:5000/admin/users/${username}`, {
        withCredentials: true,
      });

      if (res.data.success) {
        setUsers((prev) => prev.filter((u) => u.username !== username));
        setMsg(`Deleted user: ${username}`);
      } else {
        setMsg(res.data.message || "Delete failed");
      }
    } catch (err) {
      console.error(err);
      setMsg("Error deleting user");
    } finally {
      setDeletingUser(null);
    }
  };

  const toggleActive = async (id) => {
    try {
      setTogglingId(id);
      const res = await axios.patch(
        `http://localhost:5000/admin/users/toggle-active/${id}`,
        {},
        { withCredentials: true }
      );
      if (res.data.success) {
        // Refresh user list after toggle
        fetchUsers();
      } else {
        setMsg("Toggle failed");
      }
    } catch (err) {
      console.error(err);
      setMsg("Error toggling status");
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="p-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-4">User Management</h2>

      {/* Search Bar */}
      <div className="mb-6 flex items-center gap-3 max-w-md">
        <Search className="text-gray-500" />
        <input
          type="text"
          placeholder="Search by name, username or email"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm outline-none focus:ring-2 focus:ring-green-300"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {msg && (
        <div className="mb-4 text-sm px-4 py-2 bg-blue-100 text-blue-700 rounded-lg shadow">
          {msg}
        </div>
      )}

      {/* Users Table */}
      <div className="overflow-x-auto">
        <table className="w-full bg-white border border-gray-200 rounded-lg shadow">
          <thead className="bg-gray-100 text-gray-800 text-sm">
            <tr>
              <th className="py-3 px-4 text-left">Full Name</th>
              <th className="py-3 px-4 text-left">Username</th>
              <th className="py-3 px-4 text-left">Email</th>
              <th className="py-3 px-4 text-left">Phone</th>
              <th className="py-3 px-4 text-left">Active</th>
              <th className="py-3 px-4 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-t border-gray-200 hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-800">{u.full_name || "—"}</td>
                <td className="px-4 py-3 text-gray-700">{u.username}</td>
                <td className="px-4 py-3 text-gray-700">{u.email || "—"}</td>
                <td className="px-4 py-3 text-gray-700">{u.phone || "—"}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleActive(u._id)}
                    disabled={togglingId === u._id}
                    className="text-green-600 hover:text-green-800"
                  >
                    {togglingId === u._id ? (
                      <Loader2 className="animate-spin w-5 h-5" />
                    ) : u.active ? (
                      <ToggleRight className="w-6 h-6" />
                    ) : (
                      <ToggleLeft className="w-6 h-6 text-gray-400" />
                    )}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleDelete(u.username)}
                    disabled={deletingUser === u.username}
                    className="text-red-600 hover:text-red-800 flex items-center gap-1 font-semibold"
                  >
                    {deletingUser === u.username ? (
                      <>
                        <Loader2 className="animate-spin w-4 h-4" />
                        Deleting...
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
            {users.length === 0 && (
              <tr>
                <td colSpan="6" className="text-center py-6 text-gray-500">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUsers;
