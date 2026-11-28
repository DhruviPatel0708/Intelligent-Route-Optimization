
import { useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();

  // CustomerLayout already supplies the sidebar and page container.
  // Avoid nesting the older dashboard layout inside it.
  if (pathname.startsWith("/customer/")) {
    return <>{children}</>;
  }

  return (
    <div className="dashboard-shell">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="dashboard-main">
        <Navbar onMenu={() => setSidebarOpen(true)} />

        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
