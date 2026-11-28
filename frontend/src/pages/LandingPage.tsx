import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock3,
  Gauge,
  MapPinned,
  Menu,
  Navigation,
  PackageCheck,
  Route,
  ShieldCheck,
  Truck,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import "../styles/landing.css";

const stats = [
  {
    value: "50",
    label: "Delivery Orders",
    icon: PackageCheck,
    tone: "mint",
  },
  {
    value: "5",
    label: "Fleet Vehicles",
    icon: Truck,
    tone: "blue",
  },
  {
    value: "7,895",
    label: "Gujarat Locations",
    icon: MapPinned,
    tone: "lavender",
  },
  {
    value: "Greedy DSA",
    label: "Custom Route Engine",
    icon: Route,
    tone: "peach",
  },
];

const advantages = [
  {
    icon: Route,
    title: "Smart Route Planning",
    description:
      "Create practical delivery sequences using custom greedy route selection while considering delivery requirements.",
    tone: "mint",
  },
  {
    icon: MapPinned,
    title: "Road-Aware Routing",
    description:
      "Use OpenStreetMap and OSRM road information to work with actual road networks instead of straight-line routes.",
    tone: "blue",
  },
  {
    icon: Gauge,
    title: "Vehicle Capacity",
    description:
      "Consider vehicle capacity and route limits before assigning orders to keep delivery planning realistic.",
    tone: "lavender",
  },
  {
    icon: Clock3,
    title: "Time Windows",
    description:
      "Plan around customer delivery windows and service times to create more practical delivery sequences.",
    tone: "peach",
  },
];

const workflow = [
  {
    number: "01",
    title: "Add delivery orders",
    description:
      "Collect destination, weight, priority and delivery-window information.",
  },
  {
    number: "02",
    title: "Check the fleet",
    description:
      "Review available vehicles, capacity and route constraints.",
  },
  {
    number: "03",
    title: "Build the route",
    description:
      "The custom greedy algorithm selects practical next stops for each vehicle.",
  },
  {
    number: "04",
    title: "Visualize the journey",
    description:
      "See delivery locations and routes using an interactive road-aware map.",
  },
];

function RoutePreviewGraphic() {
  return (
    <div className="route-visual" aria-label="Intelligent route optimization illustration">
      <div className="route-visual-top">
        <div className="route-visual-badge">
          <Navigation size={15} />
          Live Route Planning
        </div>

        <div className="route-visual-status">
          <span />
          Ready
        </div>
      </div>

      <div className="route-sun" />

      <div className="route-hills">
        <span className="hill hill-one" />
        <span className="hill hill-two" />
        <span className="hill hill-three" />
      </div>

      <div className="route-city">
        <span className="building building-one" />
        <span className="building building-two" />
        <span className="building building-three" />
        <span className="building building-four" />
        <span className="building building-five" />
        <span className="building building-six" />
        <span className="building building-seven" />
      </div>

      <svg
        className="route-road"
        viewBox="0 0 900 540"
        role="presentation"
        aria-hidden="true"
      >
        <path
          className="road-outline"
          d="M40 500 C170 420 135 325 290 290 C425 260 460 400 575 355 C700 305 700 175 865 85"
        />

        <path
          className="road-inner"
          d="M40 500 C170 420 135 325 290 290 C425 260 460 400 575 355 C700 305 700 175 865 85"
        />

        <path
          className="route-line"
          d="M40 500 C170 420 135 325 290 290 C425 260 460 400 575 355 C700 305 700 175 865 85"
        />
      </svg>

      <div className="map-pin pin-one">
        <MapPinned size={19} />
      </div>

      <div className="map-pin pin-two">
        <MapPinned size={19} />
      </div>

      <div className="map-pin pin-three">
        <MapPinned size={19} />
      </div>

      <div className="map-pin pin-four">
        <MapPinned size={19} />
      </div>

      <div className="route-start">
        <span />
        Distribution Center
      </div>

      <div className="route-destination">
        <MapPinned size={15} />
        Final Delivery
      </div>

      <div className="delivery-truck">
        <div className="truck-shadow" />

        <div className="truck-body">
          <div className="truck-cabin">
            <span className="truck-window" />
            <span className="truck-headlight" />
          </div>

          <div className="truck-container">
            <span />
            <span />
            <span />
          </div>
        </div>

        <div className="truck-wheel wheel-one" />
        <div className="truck-wheel wheel-two" />
      </div>

      <div className="route-info-card route-info-main glass-panel">
        <div className="route-info-icon">
          <Navigation size={18} />
        </div>

        <div>
          <span>Route status</span>
          <strong>Optimized</strong>
        </div>

        <CheckCircle2 size={20} className="route-check" />
      </div>

      <div className="route-info-card route-info-distance glass-panel">
        <span className="route-card-label">Route planning</span>

        <strong>Priority + Capacity</strong>

        <div className="route-progress">
          <span />
        </div>

        <div className="route-progress-labels">
          <span>Constraints</span>
          <strong>Checked</strong>
        </div>
      </div>

      <div className="route-info-card route-info-stops glass-panel">
        <div className="stops-header">
          <span>Delivery sequence</span>
          <strong>4 stops</strong>
        </div>

        <div className="stop-row">
          <span className="stop-dot active" />
          <span>Priority</span>
          <strong>Handled</strong>
        </div>

        <div className="stop-row">
          <span className="stop-dot" />
          <span>Capacity</span>
          <strong>Checked</strong>
        </div>

        <div className="stop-row">
          <span className="stop-dot" />
          <span>Time window</span>
          <strong>Planned</strong>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  const handleSwitchAccount = () => {
    closeMobileMenu();
    navigate("/login");
  };

  return (
    <main className="landing-page">
      {/* =====================================================
          NAVIGATION
          ===================================================== */}

      <header className="landing-navbar">
        <div className="landing-container navbar-inner">
          <Link
            to="/"
            className="landing-brand"
            onClick={closeMobileMenu}
          >
            <div className="landing-brand-icon">
              <Truck size={22} />
            </div>

            <div className="landing-brand-text">
              <strong>Intelligent Route</strong>
              <span>Optimization</span>
            </div>
          </Link>

          <nav
            className={`landing-nav-links ${
              mobileMenuOpen ? "mobile-open" : ""
            }`}
          >
            <Link to="/" className="active" onClick={closeMobileMenu}>
              Home
            </Link>

            <Link to="/features" onClick={closeMobileMenu}>
              Features
            </Link>

            <Link to="/how-it-works" onClick={closeMobileMenu}>
              How It Works
            </Link>

            <Link to="/about" onClick={closeMobileMenu}>
              About
            </Link>

            <Link to="/contact" onClick={closeMobileMenu}>
              Contact
            </Link>

            <div className="mobile-nav-actions">
              <Link
                to="/login"
                className="nav-login-button"
                onClick={closeMobileMenu}
              >
                Login
              </Link>

              <Link
                to="/signup"
                className="nav-signup-button"
                onClick={closeMobileMenu}
              >
                Sign Up
              </Link>

              <button
                type="button"
                className="nav-switch-button"
                onClick={handleSwitchAccount}
              >
                Switch Account
              </button>
            </div>
          </nav>

          <div className="desktop-nav-actions">
            <Link to="/login" className="nav-login-button">
              Login
            </Link>

            <Link to="/signup" className="nav-signup-button">
              Sign Up
            </Link>

            <button
              type="button"
              className="nav-switch-button"
              onClick={handleSwitchAccount}
            >
              Switch Account
            </button>
          </div>

          <button
            type="button"
            className="mobile-menu-button"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileMenuOpen((current) => !current)}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      {/* =====================================================
          HERO
          ===================================================== */}

      <section className="landing-hero">
        <div className="hero-background-circle hero-circle-one" />
        <div className="hero-background-circle hero-circle-two" />

        <div className="landing-container hero-container">
          <div className="hero-copy">
            <div className="hero-eyebrow">
              <span className="eyebrow-dot" />
              SMARTER LOGISTICS FOR A BETTER JOURNEY
            </div>

            <h1>
              Intelligent
              <span> Route Optimization</span>
            </h1>

            <h2>Smarter routes. Faster deliveries. Better decisions.</h2>

            <p className="hero-description">
              Plan practical delivery routes using custom greedy algorithms,
              vehicle constraints, road-network information and interactive
              maps — all in one simple platform.
            </p>

            <div className="hero-actions">
              <Link
                to="/signup"
                className="landing-button landing-button-primary"
              >
                Get Started
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/features"
                className="landing-button landing-button-secondary"
              >
                Explore Features
              </Link>
            </div>

            <div className="hero-trust-row">
              <div className="hero-trust-item">
                <ShieldCheck size={17} />
                <span>Constraint-aware planning</span>
              </div>

              <div className="hero-trust-item">
                <Navigation size={17} />
                <span>Road-aware routes</span>
              </div>

              <div className="hero-trust-item">
                <CheckCircle2 size={17} />
                <span>Multi-vehicle support</span>
              </div>
            </div>
          </div>

          <div className="hero-visual-wrap">
            <RoutePreviewGraphic />
          </div>
        </div>
      </section>

      {/* =====================================================
          STATS
          ===================================================== */}

      <section className="stats-section">
        <div className="landing-container">
          <div className="stats-grid">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  className={`stat-card stat-${stat.tone}`}
                  key={stat.label}
                >
                  <div className="stat-icon">
                    <Icon size={20} />
                  </div>

                  <div>
                    <strong>{stat.value}</strong>
                    <span>{stat.label}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================
          ADVANTAGES
          ===================================================== */}

      <section className="advantages-section" id="advantages">
        <div className="landing-container">
          <div className="section-heading centered">
            <span className="section-kicker">OUR ADVANTAGES</span>

            <h2>
              Everything you need for
              <span> smarter delivery planning.</span>
            </h2>

            <p>
              Bring orders, vehicles, route constraints and road-aware
              navigation together in one clean workflow.
            </p>
          </div>

          <div className="advantages-grid">
            {advantages.map((item) => {
              const Icon = item.icon;

              return (
                <article
                  className={`advantage-card advantage-${item.tone}`}
                  key={item.title}
                >
                  <div className="advantage-icon">
                    <Icon size={23} />
                  </div>

                  <div className="advantage-content">
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>

                  <div className="advantage-arrow">
                    <ArrowRight size={17} />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================
          WORKFLOW
          ===================================================== */}

      <section className="workflow-section">
        <div className="landing-container">
          <div className="workflow-layout">
            <div className="workflow-copy">
              <span className="section-kicker">HOW IT WORKS</span>

              <h2>
                From orders to
                <span> optimized routes.</span>
              </h2>

              <p>
                The workflow keeps route planning simple: understand delivery
                requirements, check the available fleet, select practical
                stops and visualize the resulting route.
              </p>

              <Link
                to="/how-it-works"
                className="text-link"
              >
                See how the system works
                <ArrowRight size={17} />
              </Link>
            </div>

            <div className="workflow-list">
              {workflow.map((item) => (
                <div className="workflow-item" key={item.number}>
                  <div className="workflow-number">{item.number}</div>

                  <div className="workflow-item-content">
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          TECHNOLOGY
          ===================================================== */}

      <section className="technology-section">
        <div className="landing-container">
          <div className="technology-card glass-panel">
            <div className="technology-content">
              <span className="section-kicker">BUILT FOR REAL ROUTING</span>

              <h2>
                Practical algorithms.
                <span> Real road information.</span>
              </h2>

              <p>
                Intelligent Route Optimization combines custom greedy route
                selection with vehicle constraints and OpenStreetMap-based
                routing information to create routes that are easier to
                understand and operate.
              </p>

              <div className="technology-pills">
                <span>
                  <Route size={15} />
                  Greedy DSA
                </span>

                <span>
                  <MapPinned size={15} />
                  OpenStreetMap
                </span>

                <span>
                  <Navigation size={15} />
                  OSRM
                </span>

                <span>
                  <BarChart3 size={15} />
                  Route Evaluation
                </span>
              </div>
            </div>

            <div className="technology-visual">
              <div className="technology-orbit orbit-one" />
              <div className="technology-orbit orbit-two" />

              <div className="technology-center">
                <Route size={28} />
                <span>
                  Route
                  <br />
                  Engine
                </span>
              </div>

              <div className="technology-node node-one">
                <Truck size={18} />
                <span>Fleet</span>
              </div>

              <div className="technology-node node-two">
                <MapPinned size={18} />
                <span>Map</span>
              </div>

              <div className="technology-node node-three">
                <Clock3 size={18} />
                <span>Time</span>
              </div>

              <div className="technology-node node-four">
                <Users size={18} />
                <span>Orders</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          CTA
          ===================================================== */}

      <section className="landing-cta-section">
        <div className="landing-container">
          <div className="landing-cta-card">
            <div>
              <span className="section-kicker">READY TO MOVE SMARTER?</span>

              <h2>Plan the route. Deliver with confidence.</h2>

              <p>
                Start with your delivery requirements and explore the
                Intelligent Route Optimization workflow.
              </p>
            </div>

            <div className="landing-cta-actions">
              <Link
                to="/signup"
                className="landing-button landing-button-primary"
              >
                Create Account
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/features"
                className="landing-button landing-button-light"
              >
                View Features
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          FOOTER
          ===================================================== */}

      <footer className="landing-footer">
        <div className="landing-container footer-inner">
          <div className="footer-brand">
            <div className="footer-brand-icon">
              <Truck size={19} />
            </div>

            <div>
              <strong>Intelligent Route Optimization</strong>
              <span>
                Smarter movement. Better delivery planning.
              </span>
            </div>
          </div>

          <div className="footer-links">
            <Link to="/">Home</Link>
            <Link to="/features">Features</Link>
            <Link to="/how-it-works">How It Works</Link>
            <Link to="/about">About</Link>
            <Link to="/contact">Contact</Link>
          </div>

          <div className="footer-account-links">
            <Link to="/login">Login</Link>
            <Link to="/signup">Sign Up</Link>
            <button type="button" onClick={handleSwitchAccount}>
              Switch Account
            </button>
          </div>

          <p className="footer-copy">
            © {new Date().getFullYear()} Intelligent Route Optimization
          </p>
        </div>
      </footer>
    </main>
  );
}