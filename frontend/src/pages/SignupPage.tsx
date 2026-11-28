import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  Truck,
  UserRound,
} from "lucide-react";
import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const { signup } = useAuth();
  const navigate = useNavigate();

  const getErrorMessage = (err: unknown): string => {
    if (
      typeof err === "object" &&
      err !== null &&
      "response" in err
    ) {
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

              return typeof message === "string"
                ? message
                : null;
            }

            return null;
          })
          .filter(
            (message): message is string =>
              message !== null
          );

        if (messages.length > 0) {
          return messages.join(", ");
        }
      }
    }

    if (err instanceof Error && err.message) {
      return err.message;
    }

    return "Unable to create your account. Please try again.";
  };

  const submit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setSuccess(false);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (!trimmedEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (!/^\d{10}$/.test(phone)) {
      setError(
        "Please enter a valid 10-digit phone number."
      );
      return;
    }

    if (password.length < 8) {
      setError(
        "Password must contain at least 8 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await signup({
        full_name: trimmedName,
        email: trimmedEmail,
        phone,
        password,
      });

      setSuccess(true);

      window.setTimeout(() => {
        navigate("/login", {
          replace: true,
        });
      }, 1000);
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page signup-page">
      {/* LEFT VISUAL */}
      <section className="auth-visual signup-visual">
        <Link
          to="/"
          className="auth-brand"
        >
          <span className="auth-brand-icon">
            <Truck
              size={21}
              strokeWidth={2.2}
            />
          </span>

          <span>
            Intelligent{" "}
            <strong>
              Route Optimization
            </strong>
          </span>
        </Link>

        {/* CREATIVE ROUTE SCENE */}
        <div
          className="signup-route-scene"
          aria-hidden="true"
        >
          <div className="scene-road scene-road-one" />
          <div className="scene-road scene-road-two" />
          <div className="scene-road scene-road-three" />

          <div className="scene-house scene-house-one" />
          <div className="scene-house scene-house-two" />

          <div className="scene-location scene-location-one">
            <MapPin size={12} />
          </div>

          <div className="scene-location scene-location-two">
            <MapPin size={12} />
          </div>

          <div className="scene-truck">
            <Truck
              size={34}
              strokeWidth={1.8}
            />
          </div>
        </div>

        <div className="auth-visual-copy signup-copy">
          <span className="auth-eyebrow">
            YOUR DELIVERY WORKSPACE
          </span>

          <h1>
            Start your
            <br />
            <em>journey here.</em>
          </h1>

          <p>
            Create your customer account and
            keep your delivery information,
            orders and routes connected in
            one place.
          </p>
        </div>

        <div className="signup-benefit-strip">
          <div>
            <strong>01</strong>
            <span>Manage orders</span>
          </div>

          <div>
            <strong>02</strong>
            <span>Track deliveries</span>
          </div>

          <div>
            <strong>03</strong>
            <span>Stay connected</span>
          </div>
        </div>
      </section>

      {/* RIGHT FORM */}
      <section className="auth-form-area signup-form-area">
        <div className="auth-card signup-card">
          <div className="login-mobile-brand">
            <span className="auth-brand-icon">
              <Truck
                size={20}
                strokeWidth={2.2}
              />
            </span>

            <span>
              Intelligent{" "}
              <strong>
                Route Optimization
              </strong>
            </span>
          </div>

          <div className="auth-card-heading">
            <span className="auth-small-label">
              CREATE ACCOUNT
            </span>

            <h2>
              Get started with
              <br />
              RouteFlow
            </h2>

            <p>
              Create your customer account
              in a few simple steps.
            </p>
          </div>

          {/* ERROR */}
          {error && (
            <div
              className="auth-error"
              role="alert"
            >
              <strong>
                Account creation unsuccessful
              </strong>

              <span>{error}</span>
            </div>
          )}

          {/* SUCCESS */}
          {success && (
            <div
              className="auth-success"
              role="status"
            >
              <CheckCircle2 size={18} />

              <span>
                Account created successfully.
                Taking you to login...
              </span>
            </div>
          )}

          <form
            onSubmit={submit}
            className="auth-form"
          >
            {/* NAME */}
            <div className="form-field">
              <label htmlFor="signup-name">
                Full name
              </label>

              <div className="input-wrapper">
                <UserRound
                  size={18}
                  className="input-icon"
                />

                <input
                  id="signup-name"
                  type="text"
                  value={fullName}
                  onChange={(event) => {
                    setFullName(
                      event.target.value
                    );
                    setError("");
                  }}
                  placeholder="Your full name"
                  autoComplete="name"
                  disabled={
                    loading || success
                  }
                  required
                />
              </div>
            </div>

            {/* EMAIL */}
            <div className="form-field">
              <label htmlFor="signup-email">
                Email address
              </label>

              <div className="input-wrapper">
                <Mail
                  size={18}
                  className="input-icon"
                />

                <input
                  id="signup-email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(
                      event.target.value
                    );
                    setError("");
                  }}
                  placeholder="you@example.com"
                  autoComplete="email"
                  disabled={
                    loading || success
                  }
                  required
                />
              </div>
            </div>

            {/* PHONE */}
            <div className="form-field">
              <label htmlFor="signup-phone">
                Phone number
              </label>

              <div className="input-wrapper">
                <Phone
                  size={18}
                  className="input-icon"
                />

                <input
                  id="signup-phone"
                  type="tel"
                  value={phone}
                  onChange={(event) => {
                    setPhone(
                      event.target.value
                        .replace(/\D/g, "")
                        .slice(0, 10)
                    );

                    setError("");
                  }}
                  placeholder="10-digit phone number"
                  inputMode="numeric"
                  autoComplete="tel"
                  disabled={
                    loading || success
                  }
                  required
                />
              </div>
            </div>

            {/* PASSWORDS */}
            <div className="signup-password-grid">
              <div className="form-field">
                <label htmlFor="signup-password">
                  Password
                </label>

                <div className="input-wrapper">
                  <LockKeyhole
                    size={18}
                    className="input-icon"
                  />

                  <input
                    id="signup-password"
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    value={password}
                    onChange={(event) => {
                      setPassword(
                        event.target.value
                      );
                      setError("");
                    }}
                    placeholder="Minimum 8 characters"
                    autoComplete="new-password"
                    disabled={
                      loading || success
                    }
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowPassword(
                        (current) =>
                          !current
                      )
                    }
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    disabled={
                      loading || success
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="signup-confirm-password">
                  Confirm password
                </label>

                <div className="input-wrapper">
                  <LockKeyhole
                    size={18}
                    className="input-icon"
                  />

                  <input
                    id="signup-confirm-password"
                    type={
                      showConfirmPassword
                        ? "text"
                        : "password"
                    }
                    value={confirmPassword}
                    onChange={(event) => {
                      setConfirmPassword(
                        event.target.value
                      );
                      setError("");
                    }}
                    placeholder="Enter again"
                    autoComplete="new-password"
                    disabled={
                      loading || success
                    }
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowConfirmPassword(
                        (current) =>
                          !current
                      )
                    }
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    disabled={
                      loading || success
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* SUBMIT */}
            <button
              type="submit"
              className="auth-submit-button"
              disabled={
                loading || success
              }
            >
              {loading ? (
                <>
                  <span className="button-spinner" />
                  Creating account...
                </>
              ) : (
                <>
                  Create customer account
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* EXACT ACCOUNT SWITCH LINE */}
          <div className="auth-switch-text signup-switch-text">
            <span>
              Already have an account??
            </span>

            <Link to="/login">
              Sign in
            </Link>
          </div>

          <p className="auth-bottom-note">
            Public registration creates a
            Customer account. Driver and Admin
            access is assigned separately.
          </p>
        </div>
      </section>
    </main>
  );
}