import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  FileSearch2,
  ShieldCheck,
  BookOpenText,
  PanelLeft,
  Wheat,
  MessageSquare,
} from "lucide-react";

const links = [
  { to: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/admin/users", icon: Users, label: "Manage Users" },
  { to: "/admin/predictions", icon: FileSearch2, label: "User Predictions" },
  { to: "/admin/contacts", icon: MessageSquare, label: "Contact Messages" },
  { to: "/admin/diseases", icon: ShieldCheck, label: "Edit Disease Cause-Cure" },
  { to: "/admin/recommendations", icon: BookOpenText, label: "Edit Recommendations" },
  { to: "/admin/alternatecrops", icon: Wheat, label: "Edit Alternate Crops" },
];

const AdminSidebar = () => (
  <div className="w-85 bg-gray-900 h-screen p-6 flex flex-col shadow-2xl">
    {/* Sidebar Header */}
    <div className="flex items-center gap-3 mb-10 text-white">
      <PanelLeft size={26} className="text-teal-400" />
      <h1 className="text-2xl font-extrabold tracking-wide">Admin Panel</h1>
    </div>

    {/* Nav Links */}
    <nav className="flex flex-col space-y-2">
      {links.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `group flex items-center gap-4 px-5 py-3 rounded-lg font-medium transition-all duration-200 ${
              isActive
                ? "bg-gradient-to-r from-teal-500 to-green-500 text-white shadow-md"
                : "text-gray-300 hover:bg-gray-800 hover:text-white"
            }`
          }
        >
          <Icon
            size={22}
            className="transition-transform duration-300 group-hover:scale-110"
          />
          <span className="text-base">{label}</span>
        </NavLink>
      ))}
    </nav>
  </div>
);

export default AdminSidebar;
