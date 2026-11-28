
import { Navigate, Route, Routes } from "react-router-dom";

import useAuth from "./hooks/useAuth";
import ProtectedRoute from "./components/ProtectedRoute";

// Public pages
import LandingPage from "./pages/LandingPage";
import FeaturesPage from "./pages/FeaturesPage";
import HowItWorksPage from "./pages/HowItWorksPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";

// Authentication pages
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";

// Common protected pages
import ProfilePage from "./pages/ProfilePage";
import SettingsPage from "./pages/SettingsPage";
import NotificationsPage from "./pages/NotificationsPage";
import MapPage from "./pages/MapPage";

// Customer layout and pages
import CustomerLayout from "./components/customer/CustomerLayout";
import CustomerDashboardPage from "./pages/customer/CustomerDashboardPage";
import CustomerNewOrderPage from "./pages/customer/CustomerNewOrderPage";
import CustomerOrdersPage from "./pages/customer/CustomerOrdersPage";
import CustomerOrderDetailsPage from "./pages/customer/CustomerOrderDetailsPage";
import CustomerTrackingPage from "./pages/customer/CustomerTrackingPage";
import CustomerHistoryPage from "./pages/customer/CustomerHistoryPage";
import CustomerSectionPage from "./pages/customer/CustomerSectionPage";
import CustomerSupportPage from "./pages/customer/CustomerSupportPage";

// Driver and admin pages
import DriverDashboardPage from "./pages/driver/DriverDashboardPage";
import DriverMapPage from "./pages/driver/DriverMapPage";

import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminOrdersPage from "./pages/admin/AdminOrdersPage";
import AdminVehiclesPage from "./pages/admin/AdminVehiclesPage";
import AdminDriversPage from "./pages/admin/AdminDriversPage";
import AdminCustomersPage from "./pages/admin/AdminCustomersPage";
import AdminRoutesPage from "./pages/admin/AdminRoutesPage";
import AdminAnalyticsPage from "./pages/admin/AdminAnalyticsPage";

import EmergencyPage from "./pages/EmergencyPage";

import DriverRoutePage from "./pages/driver/DriverRoutePage";
import DriverOrdersPage from "./pages/driver/DriverOrdersPage";
import DriverVehiclePage from "./pages/driver/DriverVehiclePage";
import DriverHistoryPage from "./pages/driver/DriverHistoryPage";
import DriverEmergencyPage from "./pages/driver/DriverEmergencyPage";


// ============================================================
// ROLE DASHBOARD REDIRECT
// ============================================================

function RoleDashboardRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="page-loading">
        Loading your dashboard...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const role = String(user.role || "").toUpperCase();

  if (role === "ADMIN") {
    return <Navigate to="/admin/dashboard" replace />;
  }

  if (role === "DRIVER") {
    return <Navigate to="/driver/dashboard" replace />;
  }

  return <Navigate to="/customer/dashboard" replace />;
}


// ============================================================
// ROLE-BASED MAP PAGE
// ============================================================

// Keep the existing shared map for customers and admins.
// Drivers continue using their dedicated GPS-enabled map.

function RoleMapPage() {
  const { user } = useAuth();

  const role = String(user?.role || "").toUpperCase();

  if (role === "DRIVER") {
    return <DriverMapPage />;
  }

  return <MapPage />;
}


// ============================================================
// MAIN APPLICATION
// ============================================================

export default function App() {
  return (
    <Routes>

      {/* ================================================== */}
      {/* PUBLIC PAGES */}
      {/* ================================================== */}

      <Route path="/" element={<LandingPage />} />

      <Route
        path="/features"
        element={<FeaturesPage />}
      />

      <Route
        path="/how-it-works"
        element={<HowItWorksPage />}
      />

      <Route
        path="/about"
        element={<AboutPage />}
      />

      <Route
        path="/contact"
        element={<ContactPage />}
      />


      {/* ================================================== */}
      {/* AUTHENTICATION */}
      {/* ================================================== */}

      <Route
        path="/login"
        element={<LoginPage />}
      />

      <Route
        path="/signup"
        element={<SignupPage />}
      />

      <Route
        path="/forgot-password"
        element={<ForgotPasswordPage />}
      />


      {/* ================================================== */}
      {/* ROLE-BASED DASHBOARD REDIRECT */}
      {/* ================================================== */}

      <Route element={<ProtectedRoute />}>
        <Route
          path="/dashboard"
          element={<RoleDashboardRedirect />}
        />
      </Route>


      {/* ================================================== */}
      {/* COMMON PROTECTED PAGES */}
      {/* ================================================== */}

      <Route element={<ProtectedRoute />}>

        <Route
          path="/profile"
          element={<ProfilePage />}
        />

        <Route
          path="/settings"
          element={<SettingsPage />}
        />

        <Route
          path="/notifications"
          element={<NotificationsPage />}
        />

        <Route
          path="/map"
          element={<RoleMapPage />}
        />

      </Route>


      {/* ================================================== */}
      {/* CUSTOMER PAGES */}
      {/* ================================================== */}

      <Route
        element={
          <ProtectedRoute allowedRoles={["CUSTOMER"]} />
        }
      >

        <Route element={<CustomerLayout />}>

          <Route
            path="/customer/dashboard"
            element={<CustomerDashboardPage />}
          />

          <Route
            path="/customer/new-order"
            element={<CustomerNewOrderPage />}
          />

          <Route
            path="/customer/orders"
            element={<CustomerOrdersPage />}
          />

          <Route
            path="/customer/orders/:orderId"
            element={<CustomerOrderDetailsPage />}
          />

          <Route
            path="/customer/tracking"
            element={<CustomerTrackingPage />}
          />

          <Route
            path="/customer/tracking/:orderId"
            element={<CustomerTrackingPage />}
          />

          <Route
            path="/customer/routes"
            element={<CustomerSectionPage />}
          />

          <Route
            path="/customer/eta"
            element={<CustomerSectionPage />}
          />

          <Route
            path="/customer/vehicle"
            element={<CustomerSectionPage />}
          />

          <Route
            path="/customer/timeline"
            element={<CustomerSectionPage />}
          />

          {/* Customer Help & Support */}
          <Route
            path="/customer/support"
            element={<CustomerSupportPage />}
          />

          <Route
            path="/customer/history"
            element={<CustomerHistoryPage />}
          />

          <Route
            path="/customer/receipts"
            element={<CustomerSectionPage />}
          />

          <Route
            path="/customer/profile"
            element={<ProfilePage />}
          />

          <Route
            path="/customer/notifications"
            element={<NotificationsPage />}
          />

          <Route
            path="/customer/security"
            element={<SettingsPage />}
          />

        </Route>

      </Route>


      {/* ================================================== */}
      {/* DRIVER PAGES */}
      {/* Existing Driver Dashboard is preserved. */}
      {/* ================================================== */}

      <Route
        element={
          <ProtectedRoute allowedRoles={["DRIVER"]} />
        }
      >

        <Route
          path="/driver/dashboard"
          element={<DriverDashboardPage />}
        />

        <Route
          path="/driver/map"
          element={<DriverMapPage />}
        />

        <Route
          path="/driver/route"
          element={<DriverRoutePage />}
        />

        <Route
          path="/driver/orders"
          element={<DriverOrdersPage />}
        />

        <Route
          path="/driver/vehicle"
          element={<DriverVehiclePage />}
        />

        <Route
          path="/driver/history"
          element={<DriverHistoryPage />}
        />

        <Route
          path="/driver/emergency"
          element={<DriverEmergencyPage />}
        />

      </Route>


      {/* ================================================== */}
      {/* ADMIN PAGES */}
      {/* ================================================== */}

      <Route
        element={
          <ProtectedRoute allowedRoles={["ADMIN"]} />
        }
      >

        <Route
          path="/admin/dashboard"
          element={<AdminDashboardPage />}
        />

        <Route
          path="/admin/orders"
          element={<AdminOrdersPage />}
        />

        <Route
          path="/admin/vehicles"
          element={<AdminVehiclesPage />}
        />

        <Route
          path="/admin/drivers"
          element={<AdminDriversPage />}
        />

        <Route
          path="/admin/customers"
          element={<AdminCustomersPage />}
        />

        <Route
          path="/admin/routes"
          element={<AdminRoutesPage />}
        />

        <Route
          path="/admin/analytics"
          element={<AdminAnalyticsPage />}
        />

        <Route
          path="/emergency"
          element={<EmergencyPage />}
        />

      </Route>


      {/* ================================================== */}
      {/* UNKNOWN URL */}
      {/* ================================================== */}

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}
