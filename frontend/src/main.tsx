
import {
  StrictMode,
} from "react";

import {
  createRoot,
} from "react-dom/client";

import {
  BrowserRouter,
} from "react-router-dom";

import App from "./App";

import {
  AuthProvider,
} from "./context/AuthContext";

/* ==========================================
   GLOBAL STYLES
   ========================================== */

import "./styles/global.css";
import "./styles/dashboard.css";
import "./styles/sidebar.css";
import "./styles/responsive.css";
import "./styles/public.css";
import "./styles/auth.css";
import "./styles/map.css";
import "./styles/notifications.css";

/* ==========================================
   ADMIN DASHBOARD STYLES
   ========================================== */

import "./pages/admin/admin-customers.css";
import "./styles/admin-routes.css";
import "./styles/admin-map.css";

/* ==========================================
   THIRD-PARTY STYLES
   ========================================== */

import "leaflet/dist/leaflet.css";

/* ==========================================
   ROOT ELEMENT
   ========================================== */

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element was not found.");
}

/* ==========================================
   APPLICATION RENDERING
   ========================================== */

createRoot(rootElement).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
