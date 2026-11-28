
import { Outlet, useNavigate } from "react-router-dom";
import CustomerSidebar from "./CustomerSidebar";
import { useAuth } from "../../context/AuthContext";

export default function CustomerLayout() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <CustomerSidebar onLogout={handleLogout}>
      <Outlet />
    </CustomerSidebar>
  );
}
