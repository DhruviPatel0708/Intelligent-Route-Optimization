import {
  ArrowRight,
  Clock3,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Route,
  Send,
  Truck,
  Zap,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <main className="contact-page">
      {/* =====================================================
          NAVIGATION
          ===================================================== */}

      <header className="public-page-nav">
        <Link to="/" className="public-page-brand">
          <span className="public-brand-mark">
            <Truck size={19} />
          </span>

          <span>
            <strong>Intelligent Route</strong>
            <small>Optimization</small>
          </span>
        </Link>

        <nav className="public-page-links">
          <Link to="/">Home</Link>

          <Link to="/features">Features</Link>

          <Link to="/how-it-works">How It Works</Link>

          <Link to="/about">About</Link>

          <Link
            to="/contact"
            className="public-page-link-active"
          >
            Contact
          </Link>
        </nav>

        <div className="public-page-actions">
          <Link to="/login" className="btn btn-soft">
            Login
          </Link>

          <Link to="/signup" className="btn btn-primary">
            Sign Up
            <ArrowRight size={15} />
          </Link>
        </div>
      </header>

      {/* =====================================================
          HERO
          ===================================================== */}

      <section className="contact-hero">
        <div className="contact-hero-copy">
          <span className="eyebrow">GET IN TOUCH</span>

          <h1>
            Let&apos;s talk about
            <br />
            better routes.
          </h1>

          <p>
            Have a question about the platform, route optimization,
            delivery tracking or the project? Send us a message and
            we&apos;ll help you understand the next step.
          </p>

          <div className="contact-quick-points">
            <div>
              <div className="contact-quick-icon">
                <MessageSquare size={17} />
              </div>

              <div>
                <strong>Project support</strong>
                <span>Questions about the platform</span>
              </div>
            </div>

            <div>
              <div className="contact-quick-icon blue">
                <Clock3 size={17} />
              </div>

              <div>
                <strong>Clear communication</strong>
                <span>Simple and direct responses</span>
              </div>
            </div>
          </div>
        </div>

        {/* ROUTE VISUAL */}
        <div className="contact-hero-visual">
          <div className="contact-map-card">
            <div className="contact-map-grid" />

            <div className="contact-road contact-road-one" />
            <div className="contact-road contact-road-two" />
            <div className="contact-road contact-road-three" />

            <div className="contact-map-pin contact-pin-one">
              <MapPin size={14} />
            </div>

            <div className="contact-map-pin contact-pin-two">
              <MapPin size={14} />
            </div>

            <div className="contact-map-pin contact-pin-three">
              <MapPin size={14} />
            </div>

            <div className="contact-map-truck">
              <Truck size={20} />
            </div>

            <div className="contact-map-label">
              <span>Route operations</span>
              <strong>Connected &amp; organized</strong>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          CONTACT CONTENT
          ===================================================== */}

      <section className="contact-main">
        {/* ---------------------------------------------------
            FORM
            --------------------------------------------------- */}

        <div className="contact-form-card">
          <div className="contact-card-heading">
            <span className="eyebrow">SEND A MESSAGE</span>

            <h2>How can we help?</h2>

            <p>
              Fill in the details below and tell us what you
              would like to know.
            </p>
          </div>

          {submitted ? (
            <div className="contact-success">
              <div className="contact-success-icon">
                <Send size={23} />
              </div>

              <h3>Message received</h3>

              <p>
                Thanks for reaching out. Your message has been
                recorded successfully.
              </p>

              <button
                type="button"
                className="btn btn-soft"
                onClick={() => setSubmitted(false)}
              >
                Send another message
              </button>
            </div>
          ) : (
            <form
              className="contact-form"
              onSubmit={handleSubmit}
            >
              <div className="contact-form-row">
                <label>
                  <span>Full name</span>

                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your name"
                    required
                  />
                </label>

                <label>
                  <span>Email address</span>

                  <input
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    required
                  />
                </label>
              </div>

              <div className="contact-form-row">
                <label>
                  <span>Phone number</span>

                  <input
                    type="tel"
                    name="phone"
                    placeholder="Enter your phone number"
                  />
                </label>

                <label>
                  <span>Subject</span>

                  <select
                    name="subject"
                    defaultValue=""
                    required
                  >
                    <option value="" disabled>
                      Select a subject
                    </option>

                    <option value="project">
                      Project information
                    </option>

                    <option value="route">
                      Route optimization
                    </option>

                    <option value="tracking">
                      Delivery tracking
                    </option>

                    <option value="technical">
                      Technical question
                    </option>

                    <option value="other">
                      Other
                    </option>
                  </select>
                </label>
              </div>

              <label>
                <span>Message</span>

                <textarea
                  name="message"
                  rows={6}
                  placeholder="Tell us how we can help..."
                  required
                />
              </label>

              <button
                type="submit"
                className="btn btn-primary contact-submit"
              >
                Send message
                <Send size={15} />
              </button>
            </form>
          )}
        </div>

        {/* ---------------------------------------------------
            CONTACT INFORMATION
            --------------------------------------------------- */}

        <aside className="contact-info">
          <div className="contact-info-heading">
            <span className="eyebrow">CONTACT DETAILS</span>

            <h2>We&apos;re here to help.</h2>

            <p>
              Choose the contact option that works best for your
              question.
            </p>
          </div>

          <div className="contact-info-list">
            <a
              href="mailto:support@intelligentrouteoptimization.com"
              className="contact-info-card"
            >
              <div className="contact-info-icon green">
                <Mail size={19} />
              </div>

              <div>
                <span>Email</span>

                <strong>
                  support@intelligentrouteoptimization.com
                </strong>

                <small>
                  For project and platform questions
                </small>
              </div>

              <ArrowRight size={16} />
            </a>

            <a
              href="tel:+910000000000"
              className="contact-info-card"
            >
              <div className="contact-info-icon blue">
                <Phone size={19} />
              </div>

              <div>
                <span>Phone</span>

                <strong>+91 00000 00000</strong>

                <small>
                  For direct communication
                </small>
              </div>

              <ArrowRight size={16} />
            </a>

            <div className="contact-info-card">
              <div className="contact-info-icon orange">
                <MapPin size={19} />
              </div>

              <div>
                <span>Location</span>

                <strong>Gujarat, India</strong>

                <small>
                  Delivery operations focused on Gujarat
                </small>
              </div>
            </div>

            <div className="contact-info-card">
              <div className="contact-info-icon purple">
                <Clock3 size={19} />
              </div>

              <div>
                <span>Availability</span>

                <strong>Project support</strong>

                <small>
                  Responses during working hours
                </small>
              </div>
            </div>
          </div>
        </aside>
      </section>

      {/* =====================================================
          HELP SECTION
          ===================================================== */}

      <section className="contact-help">
        <div className="contact-section-heading">
          <span className="eyebrow">BEFORE YOU MESSAGE</span>

          <h2>
            Looking for something
            <br />
            specific?
          </h2>

          <p>
            These sections may answer your question immediately.
          </p>
        </div>

        <div className="contact-help-grid">
          <Link
            to="/features"
            className="contact-help-card"
          >
            <div className="contact-help-icon green">
              <Zap size={20} />
            </div>

            <div>
              <h3>Explore features</h3>

              <p>
                See what the route management platform can do.
              </p>
            </div>

            <ArrowRight size={17} />
          </Link>

          <Link
            to="/how-it-works"
            className="contact-help-card"
          >
            <div className="contact-help-icon blue">
              <Route size={20} />
            </div>

            <div>
              <h3>Understand the workflow</h3>

              <p>
                Learn how orders become optimized delivery routes.
              </p>
            </div>

            <ArrowRight size={17} />
          </Link>

          <Link
            to="/about"
            className="contact-help-card"
          >
            <div className="contact-help-icon orange">
              <Truck size={20} />
            </div>

            <div>
              <h3>About the project</h3>

              <p>
                Learn about the purpose and technology behind IRO.
              </p>
            </div>

            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* =====================================================
          FINAL CTA
          ===================================================== */}

      <section className="contact-final-cta">
        <div className="contact-final-icon">
          <MessageSquare size={26} />
        </div>

        <div>
          <span className="eyebrow">READY TO EXPLORE?</span>

          <h2>Start with your delivery workflow.</h2>

          <p>
            Create an account and explore the route management
            experience.
          </p>
        </div>

        <Link to="/signup" className="btn btn-primary">
          Get started
          <ArrowRight size={16} />
        </Link>
      </section>

      {/* =====================================================
          FOOTER
          ===================================================== */}

      <footer className="public-page-footer">
        <div className="public-footer-brand">
          <span className="public-brand-mark">
            <Truck size={17} />
          </span>

          <div>
            <strong>Intelligent Route Optimization</strong>
            <span>Smarter logistics. Better routes.</span>
          </div>
        </div>

        <div className="public-footer-links">
          <Link to="/">Home</Link>
          <Link to="/features">Features</Link>
          <Link to="/how-it-works">How it works</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </div>

        <span className="public-footer-copy">
          © {new Date().getFullYear()} Intelligent Route Optimization
        </span>
      </footer>
    </main>
  );
}