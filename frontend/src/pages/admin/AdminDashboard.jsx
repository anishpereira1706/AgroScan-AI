// src/pages/admin/AdminDashboard.jsx
import React from "react";
import {
  Users,
  FileSearch2,
  ShieldCheck,
  SatelliteDish,
  Sprout,
  MessageSquare
} from "lucide-react";
import { Link } from "react-router-dom";

const cards = [
  { title: "Manage Users", icon: Users, to: "/admin/users" },
  { title: "View Predictions", icon: FileSearch2, to: "/admin/predictions" },
  { title: "Contact Messages", icon: MessageSquare, to: "/admin/contacts" },
  { title: "Edit Diseases", icon: ShieldCheck, to: "/admin/diseases" },
  { title: "IoT Recommendations", icon: SatelliteDish, to: "/admin/recommendations" },
  { title: "Alternate Crops", icon: Sprout, to: "/admin/alternatecrops" },
];

const AdminDashboard = () => (
  <div className="px-4 py-8">
    <h2 className="text-3xl font-bold text-gray-800 mb-10 text-center">
      Welcome, Admin!
    </h2>
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {cards.map(({ title, icon: Icon, to }) => (
        <Link
          key={title}
          to={to}
          className="relative group overflow-hidden rounded-xl border-2 border-transparent bg-white shadow hover:shadow-lg transition-transform transform hover:scale-105"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-teal-400 to-blue-400 opacity-0 group-hover:opacity-20 transition-opacity"></div>
          <div className="p-5 flex flex-col items-center justify-center text-center h-full">
            <Icon size={36} className="mb-3 text-gray-500 group-hover:text-gray-800 transition-colors" />
            <h3 className="text-base font-semibold text-gray-800">{title}</h3>
          </div>
        </Link>
      ))}
    </div>
  </div>
);

export default AdminDashboard;
