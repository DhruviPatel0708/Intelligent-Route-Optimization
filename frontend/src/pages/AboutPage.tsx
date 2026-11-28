import {
  ArrowRight,
  CheckCircle2,
  Database,
  Gauge,
  Map,
  Route,
  ShieldCheck,
  Truck,
  Users,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";

const principles = [
  {
    icon: Route,
    title: "Practical route planning",
    text: "Routes are created around real delivery requirements instead of treating every order the same.",
    tone: "green",
  },
  {
    icon: Gauge,
    title: "Constraint-aware decisions",
    text: "Vehicle capacity, priorities, time windows and route limits are considered during planning.",
    tone: "blue",
  },
  {
    icon: Map,
    title: "Road-based visibility",
    text: "Location and routing information helps users understand where deliveries are and how routes progress.",
    tone: "orange",
  },
  {
    icon: ShieldCheck,
    title: "Clear operations",
    text: "Different roles receive the information they need without making the workflow unnecessarily complicated.",
    tone: "purple",
  },
];

const technology = [
  {
    icon: Zap,
    title: "Custom Greedy DSA",
    text: "A dedicated decision-making approach selects suitable next delivery stops.",
  },
  {
    icon: Map,
    title: "OpenStreetMap + OSRM",
    text: "Road-based geographic information supports route visualization and travel estimates.",
  },
  {
    icon: Database,
    title: "MongoDB Atlas",
    text: "Operational data can be organized across orders, vehicles, users and routes.",
  },
];

export default function AboutPage() {
  return (
    <main className="about-page">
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

          <Link
            to="/about"
            className="public-page-link-active"
          >
            About
          </Link>

          <Link to="/contact">Contact</Link>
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

      <section className="about-hero">
        <div className="about-hero-copy">
          <span className="eyebrow">ABOUT THE PROJECT</span>

          <h1>
            Making route planning
            <br />
            easier to understand.
          </h1>

          <p>
            Intelligent Route Optimization is a logistics management
            platform designed to bring delivery orders, vehicles,
            geographic information and route decisions together in one
            practical workspace.
          </p>

          <div className="about-hero-actions">
            <Link to="/how-it-works" className="btn btn-primary">
              See how it works
              <ArrowRight size={16} />
            </Link>

            <Link to="/features" className="btn btn-soft">
              Explore features
            </Link>
          </div>
        </div>

        <div className="about-hero-visual">
          <div className="about-hero-board">
            <div className="about-board-grid" />

            <div className="about-road about-road-one" />
            <div className="about-road about-road-two" />
            <div className="about-road about-road-three" />

            <div className="about-point about-point-one">
              <Map size={14} />
            </div>

            <div className="about-point about-point-two">
              <Map size={14} />
            </div>

            <div className="about-point about-point-three">
              <Map size={14} />
            </div>

            <div className="about-truck">
              <Truck size={20} />
            </div>

            <div className="about-board-label">
              <span>Delivery network</span>
              <strong>Connected routes</strong>
            </div>
          </div>

          <div className="about-floating-stat">
            <div className="about-floating-icon">
              <Route size={17} />
            </div>

            <div>
              <span>Route planning</span>
              <strong>Constraint aware</strong>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          PROJECT PURPOSE
         ===================================================== */}

      <section className="about-purpose">
        <div className="about-purpose-visual">
          <div className="purpose-card">
            <div className="purpose-card-header">
              <div>
                <span>Delivery operation</span>
                <strong>Planning overview</strong>
              </div>

              <div className="purpose-status">
                <span />
                Ready
              </div>
            </div>

            <div className="purpose-stats">
              <div>
                <span>Orders</span>
                <strong>50</strong>
              </div>

              <div>
                <span>Vehicles</span>
                <strong>05</strong>
              </div>

              <div>
                <span>Locations</span>
                <strong>7.8K</strong>
              </div>
            </div>

            <div className="purpose-route">
              <div className="purpose-route-line" />

              <div className="purpose-stop active">
                <span>1</span>
                <div>
                  <strong>Warehouse</strong>
                  <small>Starting point</small>
                </div>
              </div>

              <div className="purpose-connector" />

              <div className="purpose-stop">
                <span>2</span>
                <div>
                  <strong>Delivery area</strong>
                  <small>High priority order</small>
                </div>
              </div>

              <div className="purpose-connector" />

              <div className="purpose-stop">
                <span>3</span>
                <div>
                  <strong>Final stop</strong>
                  <small>Scheduled delivery</small>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="about-purpose-copy">
          <span className="eyebrow">WHY IT EXISTS</span>

          <h2>
            A delivery operation should not feel like a puzzle.
          </h2>

          <p>
            When an organization handles multiple orders and vehicles,
            deciding which vehicle should serve which order can quickly
            become difficult.
          </p>

          <p>
            This project brings those decisions into one system. It
            combines structured delivery data with a custom route
            optimization process so that route planning can be more
            organized, explainable and easier to manage.
          </p>

          <div className="about-purpose-points">
            <div>
              <CheckCircle2 size={15} />
              <span>Organize delivery information</span>
            </div>

            <div>
              <CheckCircle2 size={15} />
              <span>Use vehicles more effectively</span>
            </div>

            <div>
              <CheckCircle2 size={15} />
              <span>Make route decisions easier to follow</span>
            </div>

            <div>
              <CheckCircle2 size={15} />
              <span>Improve delivery visibility</span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          PRINCIPLES
         ===================================================== */}

      <section className="about-principles">
        <div className="about-section-heading">
          <span className="eyebrow">OUR APPROACH</span>

          <h2>
            Designed around
            <br />
            practical logistics.
          </h2>

          <p>
            The project focuses on useful route decisions, understandable
            information and a clean experience for everyone involved.
          </p>
        </div>

        <div className="about-principles-grid">
          {principles.map((item) => {
            const Icon = item.icon;

            return (
              <article
                key={item.title}
                className="about-principle-card"
              >
                <div
                  className={`about-principle-icon about-principle-${item.tone}`}
                >
                  <Icon size={21} />
                </div>

                <h3>{item.title}</h3>

                <p>{item.text}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* =====================================================
          TECHNOLOGY
         ===================================================== */}

      <section className="about-technology">
        <div className="about-technology-copy">
          <span className="eyebrow">TECHNOLOGY</span>

          <h2>
            Built with tools that
            <br />
            support the workflow.
          </h2>

          <p>
            The system combines web technologies, geographic routing and
            algorithmic decision-making to create a complete route
            management experience.
          </p>

          <Link to="/how-it-works" className="btn btn-primary">
            Understand the workflow
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="about-technology-list">
          {technology.map((item) => {
            const Icon = item.icon;

            return (
              <article
                key={item.title}
                className="about-tech-card"
              >
                <div className="about-tech-icon">
                  <Icon size={20} />
                </div>

                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* =====================================================
          ROLE ECOSYSTEM
         ===================================================== */}

      <section className="about-roles">
        <div className="about-section-heading">
          <span className="eyebrow">ONE PLATFORM</span>

          <h2>
            Everyone sees
            <br />
            what matters to them.
          </h2>

          <p>
            The platform separates operational responsibilities while
            keeping the overall delivery workflow connected.
          </p>
        </div>

        <div className="about-role-flow">
          <div className="about-role-box customer">
            <div className="about-role-box-icon">
              <Users size={20} />
            </div>

            <span>CUSTOMER</span>

            <strong>Track</strong>

            <small>
              Orders, status and delivery progress
            </small>
          </div>

          <ArrowRight className="about-role-arrow" size={19} />

          <div className="about-role-box driver">
            <div className="about-role-box-icon">
              <Truck size={20} />
            </div>

            <span>DRIVER</span>

            <strong>Deliver</strong>

            <small>
              Routes, stops and vehicle information
            </small>
          </div>

          <ArrowRight className="about-role-arrow" size={19} />

          <div className="about-role-box admin">
            <div className="about-role-box-icon">
              <Gauge size={20} />
            </div>

            <span>ADMIN</span>

            <strong>Manage</strong>

            <small>
              Fleet, orders, routes and performance
            </small>
          </div>
        </div>
      </section>

      {/* =====================================================
          FINAL CTA
         ===================================================== */}

      <section className="about-final-cta">
        <div className="about-final-icon">
          <Route size={26} />
        </div>

        <div>
          <span className="eyebrow">INTELLIGENT ROUTE OPTIMIZATION</span>

          <h2>Plan better. Deliver smarter.</h2>

          <p>
            Bring your delivery operation into one organized workspace.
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