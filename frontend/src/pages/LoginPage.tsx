import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  MapPin,
  Navigation,
  ShieldCheck,
  Truck,
  UserRound,
} from "lucide-react";
import { FormEvent, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import type { UserRole } from "../types/auth";

type LoginLocationState = {
  from?: {
    pathname?: string;
  };
};

const roleOptions: Array<{
  value: UserRole;
  label: string;
  icon: typeof UserRound;
}> = [
  {
    value: "CUSTOMER",
    label: "Customer",
    icon: UserRound,
  },
  {
    value: "DRIVER",
    label: "Driver",
    icon: Navigation,
  },
  {
    value: "ADMIN",
    label: "Admin",
    icon: ShieldCheck,
  },
];

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("CUSTOMER");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const locationState = location.state as LoginLocationState | null;

  const getDashboardPath = (userRole: UserRole): string => {
    switch (userRole) {
      case "ADMIN":
        return "/admin/dashboard";

      case "DRIVER":
        return "/driver/dashboard";

      case "CUSTOMER":
      default:
        return "/customer/dashboard";
    }
  };

  const getErrorMessage = (err: unknown): string => {
    if (typeof err === "object" && err !== null && "response" in err) {
      const response = (
        err as {
          response?: {
            data?: {
              detail?: unknown;
            };
          };
        }
      ).response;

      const detail = response?.data?.detail;

      if (typeof detail === "string") {
        return detail;
      }

      if (Array.isArray(detail)) {
        const messages = detail
          .map((item) => {
            if (
              typeof item === "object" &&
              item !== null &&
              "msg" in item
            ) {
              const message = (item as { msg?: unknown }).msg;

              return typeof message === "string" ? message : null;
            }

            return null;
          })
          .filter((message): message is string => message !== null);

        if (messages.length > 0) {
          return messages.join(", ");
        }
      }
    }

    if (err instanceof Error && err.message) {
      return err.message;
    }

    return "Unable to sign in. Please check your credentials and try again.";
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      const authenticatedUser = await login({
        email: trimmedEmail,
        password,
        role,
      });

      const requestedPath = locationState?.from?.pathname;

      if (requestedPath && requestedPath !== "/login") {
        navigate(requestedPath, {
          replace: true,
        });
      } else {
        navigate(getDashboardPath(authenticatedUser.role), {
          replace: true,
        });
      }
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page login-page">
      {/* LEFT VISUAL SIDE */}
      <section className="auth-visual login-visual">
        <Link to="/" className="auth-brand">
          <span className="auth-brand-icon">
            <Truck size={21} strokeWidth={2.2} />
          </span>

          <span>
            Intelligent <strong>Route Optimization</strong>
          </span>
        </Link>

        <div className="login-map-art" aria-hidden="true">
          <div className="map-glow map-glow-one" />
          <div className="map-glow map-glow-two" />

          <div className="map-road road-a" />
          <div className="map-road road-b" />
          <div className="map-road road-c" />
          <div className="map-road road-d" />

          <div className="map-route-line">
            <span className="map-point point-a" />
            <span className="map-point point-b" />
            <span className="map-point point-c" />
            <span className="map-point point-d" />
          </div>

          <div className="map-label map-start">
            <MapPin size={14} />
            Start
          </div>

          <div className="map-label map-end">
            <MapPin size={14} />
            Destination
          </div>

          <div className="map-truck">
            <Truck size={28} strokeWidth={2} />
          </div>
        </div>

        <div className="auth-visual-copy">
          <span className="auth-eyebrow">
            SMARTER ROUTES · BETTER DELIVERIES
          </span>

          <h1>
            Every delivery has
            <br />
            <em>a better route.</em>
          </h1>

          <p>
            Connect customers, drivers and operations through one simple
            transportation workspace.
          </p>
        </div>

        <div className="auth-visual-footer">
          <span>Gujarat delivery network</span>
          <span className="footer-line" />
          <span>Intelligent transportation planning</span>
        </div>
      </section>

      {/* RIGHT LOGIN SIDE */}
      <section className="auth-form-area login-form-area">
        <div className="auth-card login-card">
          <div className="login-mobile-brand">
            <span className="auth-brand-icon">
              <Truck size={20} strokeWidth={2.2} />
            </span>

            <span>
              Intelligent <strong>Route Optimization</strong>
            </span>
          </div>

          <div className="auth-card-heading">
            <span className="auth-small-label">WELCOME BACK</span>

            <h2>Sign in to continue</h2>

            <p>
              Choose your account type and enter your credentials.
            </p>
          </div>

          <form onSubmit={submit} className="auth-form">
            {/* SWITCH ACCOUNT */}
            <div className="form-field">
              <div className="switch-account-heading">
                <span>Switch account</span>
              </div>

              <div className="role-switch">
                {roleOptions.map((option) => {
                  const Icon = option.icon;
                  const selected = role === option.value;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      className={`role-switch-button ${
                        selected ? "selected" : ""
                      }`}
                      onClick={() => {
                        setRole(option.value);
                        setError("");
                      }}
                      aria-pressed={selected}
                    >
                      <Icon size={17} strokeWidth={2} />
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* EMAIL */}
            <div className="form-field">
              <label htmlFor="login-email">
                Email address
              </label>

              <div className="input-wrapper">
                <Mail
                  size={18}
                  className="input-icon"
                />

                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError("");
                  }}
                  placeholder="you@example.com"
                  autoComplete="email"
                  disabled={loading}
                  required
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div className="form-field">
              <div className="field-label-row">
                <label htmlFor="login-password">
                  Password
                </label>

                <Link
                  to="/forgot-password"
                  className="forgot-link"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="input-wrapper">
                <LockKeyhole
                  size={18}
                  className="input-icon"
                />

                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError("");
                  }}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  disabled={loading}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword((current) => !current)
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  disabled={loading}
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* ERROR */}
            {error && (
              <div
                className="auth-error"
                role="alert"
              >
                <strong>Sign in unsuccessful</strong>
                <span>{error}</span>
              </div>
            )}

            {/* SUBMIT */}
            <button
              type="submit"
              className="auth-submit-button"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="button-spinner" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* SIGNUP */}
          <div className="auth-switch-text">
            <span>Don't have an account?</span>

            <Link to="/signup">
              Create account
            </Link>
          </div>

          <p className="auth-bottom-note">
            Your selected account role is verified securely
            before access is granted.
          </p>
        </div>
      </section>
    </main>
  );
}