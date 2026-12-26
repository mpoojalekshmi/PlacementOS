import { useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

import "../styles/dashboard-layout.css";

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const openSidebar = () => {
    setSidebarOpen(true);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="pos-dashboard-layout">

      {sidebarOpen && (
        <button
          type="button"
          className="pos-sidebar-overlay"
          onClick={closeSidebar}
          aria-label="Close navigation"
        />
      )}

      <Sidebar
        isOpen={sidebarOpen}
        onClose={closeSidebar}
      />

      <div className="pos-dashboard-main">

        <Navbar onMenuClick={openSidebar} />

        <main className="pos-dashboard-content">
          <Outlet />
        </main>

      </div>

    </div>
  );
}