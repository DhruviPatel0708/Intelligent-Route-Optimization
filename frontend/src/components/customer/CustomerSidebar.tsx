
import { useState } from "react";
import {
  LayoutDashboard,
  PlusCircle,
  Package,
  MapPinned,
  History,
  UserRound,
  Bell,
  Headphones,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  Truck,
} from "lucide-react";

import { useLocation, useNavigate } from "react-router-dom";
import type { ReactNode } from "react";

import "../../styles/customer-sidebar.css";

export type CustomerSection =
  | "overview"
  | "new-order"
  | "orders"
  | "tracking"
  | "history"
  | "profile"
  | "notifications"
  | "support";

interface CustomerSidebarProps {
  children: ReactNode;
  onLogout?: () => void | Promise<void>;
}

const navigation = [
  {
    label: "Dashboard Overview",
    section: "overview" as const,
    icon: LayoutDashboard,
    path: "/customer/dashboard",
  },
  {
    label: "Place New Order",
    section: "new-order" as const,
    icon: PlusCircle,
    path: "/customer/new-order",
  },
  {
    label: "My Orders",
    section: "orders" as const,
    icon: Package,
    path: "/customer/orders",
  },
  {
    label: "Track My Delivery",
    section: "tracking" as const,
    icon: MapPinned,
    path: "/customer/tracking",
  },
  {
    label: "Order History",
    section: "history" as const,
    icon: History,
    path: "/customer/history",
  },
  {
    label: "My Profile",
    section: "profile" as const,
    icon: UserRound,
    path: "/customer/profile",
  },
  {
    label: "Notifications",
    section: "notifications" as const,
    icon: Bell,
    path: "/customer/notifications",
  },
  {
    label: "Help & Support",
    section: "support" as const,
    icon: Headphones,
    path: "/customer/support",
  },
];

export default function CustomerSidebar({
  children,
  onLogout,
}: CustomerSidebarProps) {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const activeItem = navigation.find((item) => {
    if (item.path === "/customer/orders") {
      return (
        location.pathname === "/customer/orders" ||
        /^\/customer\/orders\/[^/]+$/.test(location.pathname)
      );
    }

    if (item.path === "/customer/tracking") {
      return location.pathname.startsWith("/customer/tracking");
    }

    return location.pathname === item.path;
  });

  const goTo = (path: string) => {
    navigate(path);
    setOpen(false);
  };

  const handleLogout = async () => {
    if (onLogout) {
      await onLogout();
      return;
    }

    navigate("/login", { replace: true });
  };

  return (
    <div className="customer-shell">
      {/* Mobile Header */}
      <header className="customer-mobile-header">
        <button
          type="button"
          className="customer-menu-button"
          aria-label="Open navigation"
          onClick={() => setOpen(true)}
        >
          <Menu size={21} />
        </button>

        <span className="customer-mobile-brand">
          <span className="customer-brand-icon">
            <Truck size={21} />
          </span>

          <span>
            <strong>RouteFlow</strong>
            <small>Customer workspace</small>
          </span>
        </span>
      </header>

      {/* Mobile Overlay */}
      {open && (
        <button
          type="button"
          className="customer-sidebar-overlay"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={[
          "customer-sidebar",
          open ? "is-open" : "",
          collapsed ? "is-collapsed" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {/* Brand */}
        <div className="customer-sidebar-brand">
          <span className="customer-brand-icon">
            <Truck size={22} />
          </span>

          {!collapsed && (
            <span className="customer-brand-copy">
              <strong>RouteFlow</strong>
              <small>Delivery made simple</small>
            </span>
          )}

          <button
            type="button"
            className="customer-sidebar-close"
            aria-label="Close navigation"
            onClick={() => setOpen(false)}
          >
            <X size={19} />
          </button>
        </div>

        {/* Navigation Caption */}
        <div className="customer-sidebar-caption">
          {!collapsed && "CUSTOMER WORKSPACE"}
        </div>

        {/* Navigation Items */}
        <nav
          className="customer-sidebar-nav"
          aria-label="Customer navigation"
        >
          {navigation.map(
            ({ label, section, icon: Icon, path }) => {
              const selected = activeItem?.section === section;

              return (
                <button
                  key={section}
                  type="button"
                  title={collapsed ? label : undefined}
                  aria-current={selected ? "page" : undefined}
                  className={[
                    "customer-nav-item",
                    selected ? "active" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => goTo(path)}
                >
                  <span className="customer-nav-icon">
                    <Icon size={19} />
                  </span>

                  {!collapsed && (
                    <>
                      <span className="customer-nav-label">
                        {label}
                      </span>

                      {selected && (
                        <span className="customer-nav-indicator" />
                      )}
                    </>
                  )}
                </button>
              );
            }
          )}
        </nav>

        {/* Sidebar Bottom */}
        <div className="customer-sidebar-bottom">
          <div className="customer-sidebar-divider" />

          <button
            type="button"
            className="customer-nav-item customer-logout"
            onClick={() => void handleLogout()}
            title={collapsed ? "Log out" : undefined}
          >
            <span className="customer-nav-icon">
              <LogOut size={19} />
            </span>

            {!collapsed && (
              <span className="customer-nav-label">
                Log out
              </span>
            )}
          </button>

          <button
            type="button"
            className="customer-collapse-button"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <ChevronLeft
              size={17}
              className={collapsed ? "rotate-chevron" : ""}
            />

            {!collapsed && <span>Collapse menu</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="customer-content">
        <div className="customer-desktop-toolbar">
          <button
            type="button"
            className="customer-menu-button"
            aria-label={
              collapsed ? "Expand sidebar" : "Collapse sidebar"
            }
            onClick={() => setCollapsed((value) => !value)}
          >
            <Menu size={21} />
          </button>

          <span className="customer-toolbar-label">
            {activeItem?.label ?? "Customer workspace"}
          </span>
        </div>

        <div className="customer-page-content">
          {children}
        </div>
      </div>
    </div>
  );
}
