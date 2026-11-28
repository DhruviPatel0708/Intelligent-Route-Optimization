
import { Menu } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

interface NavbarProps {
  onMenu?: () => void;
}

export default function Navbar({ onMenu }: NavbarProps) {
  const { pathname } = useLocation();

  const dashboardPath = pathname.startsWith("/admin/")
    ? "/admin/dashboard"
    : pathname.startsWith("/driver/")
      ? "/driver/dashboard"
      : "/customer/dashboard";

  return (
    <header className="topbar">
      <button
        type="button"
        className="mobile-menu-button"
        onClick={onMenu}
        aria-label="Open navigation"
      >
        <Menu size={21} />
      </button>

      <Link
        to={dashboardPath}
        className="topbar-brand"
        aria-label="Go to dashboard"
      >
        <span className="topbar-brand-mark">IRO</span>

        <span className="topbar-brand-copy">
          <strong>Intelligent Route</strong>
          <small>Optimization</small>
        </span>
      </Link>

      <div className="topbar-spacer" />
    </header>
  );
}
