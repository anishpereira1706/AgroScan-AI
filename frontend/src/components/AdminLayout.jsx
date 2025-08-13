import React from "react";
import AdminSidebar from "./AdminSidebar";
import AdminNavbar from "./AdminNavbar";

const AdminLayout = ({ children }) => (
  <div className="flex h-screen">
    <AdminSidebar />
    <div className="flex-1 flex flex-col">
      <AdminNavbar />
      <main className="flex-1 overflow-y-auto bg-gray-100 p-8">{children}</main>
    </div>
  </div>
);

export default AdminLayout;
