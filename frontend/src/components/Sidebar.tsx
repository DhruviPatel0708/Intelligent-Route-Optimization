
import {
  BarChart3,
  Bell,
  Boxes,
  ClipboardList,
  History,
  LayoutDashboard,
  LogOut,
  Map,
  PackageSearch,
  Route,
  ShieldAlert,
  Truck,
  UserCircle,
  Users,
  X,
} from "lucide-react";

import type { ElementType } from "react";
import { NavLink, useNavigate } from "react-router-dom";

import useAuth from "../hooks/useAuth";

interface SidebarProps {
  open?: boolean;
  onClose?: () => void;
}

interface NavigationItem {
  label: string;
  path: string;
  icon: ElementType;
}

export default function Sidebar({
  open = false,
  onClose,
}: SidebarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // CUSTOMER NAVIGATION
  const customerNavigation: NavigationItem[] = [
    {
      label: "Dashboard",
      path: "/customer/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "My Orders",
      path: "/customer/orders",
      icon: Boxes,
    },
    {
      label: "Track Delivery",
      path: "/customer/tracking",
      icon: Map,
    },
    {
      label: "History",
      path: "/customer/history",
      icon: History,
    },
    {
      label: "Notifications",
      path: "/notifications",
      icon: Bell,
    },
  ];

  // DRIVER NAVIGATION
  const driverNavigation: NavigationItem[] = [
    {
      label: "Dashboard",
      path: "/driver/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "My Route",
      path: "/driver/route",
      icon: Route,
    },
    {
      label: "Assigned Orders",
      path: "/driver/orders",
      icon: ClipboardList,
    },
    {
      label: "Live Map",
      path: "/map",
      icon: Map,
    },
    {
      label: "My Vehicle",
      path: "/driver/vehicle",
      icon: Truck,
    },
    {
      label: "Delivery History",
      path: "/driver/history",
      icon: History,
    },
    {
      label: "Emergency",
      path: "/driver/emergency",
      icon: ShieldAlert,
    },
  ];

  // ADMIN NAVIGATION
  const adminNavigation: NavigationItem[] = [
    {
      label: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Orders",
      path: "/admin/orders",
      icon: PackageSearch,
    },
    {
      label: "Vehicles",
      path: "/admin/vehicles",
      icon: Truck,
    },
    {
      label: "Drivers",
      path: "/admin/drivers",
      icon: Users,
    },
    {
      label: "Customers",
      path: "/admin/customers",
      icon: UserCircle,
    },
    {
      label: "Routes",
      path: "/admin/routes",
      icon: Route,
    },
    {
      label: "Live Map",
      path: "/map",
      icon: Map,
    },
    {
      label: "Analytics",
      path: "/admin/analytics",
      icon: BarChart3,
    },
    {
      label: "Emergency",
      path: "/emergency",
      icon: ShieldAlert,
    },
  ];

  // SELECT NAVIGATION BASED ON USER ROLE
  const role = String(user?.role || "").toUpperCase();

  const navigation =
    role === "ADMIN"
      ? adminNavigation
      : role === "DRIVER"
        ? driverNavigation
        : customerNavigation;

  // LOGOUT
  const handleLogout = () => {
    logout();
    onClose?.();
    navigate("/login", { replace: true });
  };

  return (
    <>
      {/* MOBILE SIDEBAR OVERLAY */}
      {open && (
        <button
          type="button"
          className="sidebar-overlay"
          onClick={onClose}
          aria-label="Close navigation"
        />
      )}

      <aside
        className={`sidebar ${open ? "sidebar-open" : ""}`}
      >
        {/* BRAND */}
        <div className="sidebar-brand">
          <div className="sidebar-brand-mark">
            <Truck size={21} />
          </div>

          <div className="sidebar-brand-text">
            <strong>IRO</strong>
            <span>Route Management</span>
          </div>

          <button
            type="button"
            className="sidebar-mobile-close"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>
        </div>

        {/* USER INFORMATION */}
        <div className="sidebar-user">
          <div className="sidebar-user-avatar">
            {user?.full_name?.charAt(0).toUpperCase() || "U"}
          </div>

          <div className="sidebar-user-info">
            <strong>
              {user?.full_name || "User"}
            </strong>

            <span>
              {role || "CUSTOMER"}
            </span>
          </div>
        </div>

        {/* NAVIGATION */}
        <div className="sidebar-scroll-area">
          <div className="sidebar-section-title">
            MAIN MENU
          </div>

          <nav className="sidebar-navigation">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path.endsWith("/dashboard")}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `sidebar-link ${
                      isActive ? "sidebar-link-active" : ""
                    }`
                  }
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* BOTTOM LOGOUT */}
        <div className="sidebar-bottom">
          <button
            type="button"
            className="sidebar-logout-button"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
