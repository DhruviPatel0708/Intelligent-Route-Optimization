import {
  ArrowLeft,
  ArrowRight,
  KeyRound,
  Mail,
  Truck,
} from "lucide-react";

import {
  FormEvent,
  useState,
} from "react";

import {
  Link,
} from "react-router-dom";

export default function ForgotPasswordPage() {
  const [email, setEmail] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  const submit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setMessage("");
    setError("");

    if (!email.trim()) {
      setError(
        "Please enter your email address."
      );
      return;
    }

    /*
     * Password-reset backend endpoint
     * is not currently available.
     *
     * We intentionally do not pretend
     * that an email was sent.
     */
    setMessage(
      "Password reset is not enabled yet. Please contact the administrator to reset your account password."
    );
  };

  return (
    <main className="auth-page">

      <div className="auth-background-shape auth-shape-one" />
      <div className="auth-background-shape auth-shape-two" />

      <section className="auth-layout">

        {/* LEFT */}
        <div className="auth-visual">

          <Link
            to="/"
            className="auth-brand"
          >
            <span className="auth-brand-icon">
              <Truck size={21} />
            </span>

            <span>
              RouteFlow
            </span>
          </Link>

          <div className="auth-visual-content">

            <div className="auth-icon-large">
              <KeyRound size={28} />
            </div>

            <h1>
              Keep your
              <br />
              account <span>secure.</span>
            </h1>

            <p>
              Account access should stay
              simple, clear and secure.
            </p>

          </div>

        </div>

        {/* RIGHT */}
        <div className="auth-form-area">

          <div className="auth-card">

            <Link
              to="/login"
              className="auth-back-link"
            >
              <ArrowLeft size={16} />
              Back to login
            </Link>

            <div className="auth-card-heading">

              <span className="auth-small-label">
                ACCOUNT ACCESS
              </span>

              <h2>
                Forgot your password?
              </h2>

              <p>
                Enter your registered email
                address to get help with
                account access.
              </p>

            </div>

            {error && (
              <div
                className="auth-error"
                role="alert"
              >
                {error}
              </div>
            )}

            {message && (
              <div
                className="auth-info"
                role="status"
              >
                {message}
              </div>
            )}

            <form
              onSubmit={submit}
              className="auth-form"
            >

              <div className="form-field">

                <label htmlFor="forgot-email">
                  Email address
                </label>

                <div className="input-wrapper">

                  <Mail
                    size={18}
                    className="input-icon"
                  />

                  <input
                    id="forgot-email"
                    type="email"
                    value={email}
                    onChange={(event) =>
                      setEmail(
                        event.target.value
                      )
                    }
                    placeholder="you@example.com"
                    autoComplete="email"
                  />

                </div>

              </div>

              <button
                type="submit"
                className="auth-submit-button"
              >
                Request help
                <ArrowRight size={18} />
              </button>

            </form>

            <p className="auth-bottom-note">
              Password recovery will be
              connected when the backend
              reset-password endpoint is
              implemented.
            </p>

          </div>

        </div>

      </section>
    </main>
  );
}