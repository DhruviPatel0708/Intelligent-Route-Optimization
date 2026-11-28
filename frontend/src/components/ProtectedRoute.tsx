import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import useAuth from "../hooks/useAuth";

import type {
  UserRole,
} from "../types/auth";


interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}


function getDashboardPath(
  role: UserRole,
): string {

  switch (role) {

    case "ADMIN":
      return "/admin/dashboard";

    case "DRIVER":
      return "/driver/dashboard";

    case "CUSTOMER":
    default:
      return "/customer/dashboard";
  }
}


export default function ProtectedRoute({
  allowedRoles,
}: ProtectedRouteProps) {

  const {
    user,
    loading,
  } = useAuth();

  const location =
    useLocation();


  // ======================================================
  // AUTHENTICATION LOADING
  // ======================================================

  if (loading) {

    return (
      <div className="app-loading-screen">

        <div className="app-loading-card">

          <div className="app-loading-spinner" />

          <div>

            <h3>
              Checking your session
            </h3>

            <p>
              Please wait...
            </p>

          </div>

        </div>

      </div>
    );
  }


  // ======================================================
  // NOT AUTHENTICATED
  // ======================================================

  if (!user) {

    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: {
            pathname:
              location.pathname,
            search:
              location.search,
          },
        }}
      />
    );
  }


  // ======================================================
  // ROLE AUTHORIZATION
  // ======================================================

  if (
    allowedRoles &&
    allowedRoles.length > 0 &&
    !allowedRoles.includes(
      user.role,
    )
  ) {

    /*
     * The user is authenticated but doesn't
     * have permission for this route.
     *
     * Never allow the requested URL to open.
     */

    return (
      <Navigate
        to={getDashboardPath(user.role)}
        replace
      />
    );
  }


  // ======================================================
  // AUTHENTICATED + AUTHORIZED
  // ======================================================

  return <Outlet />;
}