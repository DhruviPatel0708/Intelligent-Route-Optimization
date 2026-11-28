import {
  ArrowRight,
  CheckCircle2,
  CircleDot,
  Clock3,
  Gauge,
  Map,
  MapPin,
  Package,
  Route,
  ShieldCheck,
  Truck,
  UserRound,
  Users,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function HowItWorksPage() {
  return (
    <div className="how-it-works-page">
      {/* =====================================================
          NAVIGATION
          ===================================================== */}
      <header className="public-page-nav">
        <Link to="/" className="public-page-brand">
          <span className="brand-mark">
            <Truck size={19} />
          </span>

          <span>
            <strong>IRO</strong>
            <small>Intelligent Route Optimization</small>
          </span>
        </Link>

        <nav className="public-page-links">
          <Link to="/">Home</Link>
          <Link to="/features">Features</Link>
          <Link
            to="/how-it-works"
            className="public-page-link-active"
          >
            How It Works
          </Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </nav>

        <div className="public-page-actions">
          <Link to="/login" className="btn btn-soft">
            Sign In
          </Link>

          <Link to="/signup" className="btn btn-primary">
            Get Started
          </Link>
        </div>
      </header>

      {/* =====================================================
          HERO
          ===================================================== */}
      <section className="how-hero">
        <div className="how-hero-copy">
          <span className="eyebrow">HOW IT WORKS</span>

          <h1>
            From order list to
            <br />
            <span>optimized delivery route.</span>
          </h1>

          <p>
            Intelligent Route Optimization takes delivery orders,
            vehicle constraints, priorities and locations, then
            builds practical routes using a custom Greedy
            optimization approach.
          </p>

          <div className="how-hero-actions">
            <Link to="/signup" className="btn btn-primary">
              Start Planning
              <ArrowRight size={14} />
            </Link>

            <Link to="/features" className="btn btn-soft">
              Explore Features
            </Link>
          </div>

          <div className="how-hero-checks">
            <span>
              <CheckCircle2 size={13} />
              Capacity aware
            </span>

            <span>
              <CheckCircle2 size={13} />
              Priority aware
            </span>

            <span>
              <CheckCircle2 size={13} />
              Time-window aware
            </span>

            <span>
              <CheckCircle2 size={13} />
              Road-based routing
            </span>
          </div>
        </div>

        {/* HERO WORKSPACE */}
        <div className="how-hero-visual">
          <div className="how-workspace">
            <div className="how-workspace-top">
              <div>
                <span>LIVE ROUTE PLANNING</span>
                <strong>Vehicle V-01</strong>
              </div>

              <div className="how-live-badge">
                <span />
                Route Ready
              </div>
            </div>

            <div className="how-route-area">
              <div className="how-route-line route-line-one" />
              <div className="how-route-line route-line-two" />
              <div className="how-route-line route-line-three" />

              <div className="how-location-dot dot-one">
                <MapPin size={15} />
              </div>

              <div className="how-location-dot dot-two">
                <MapPin size={15} />
              </div>

              <div className="how-location-dot dot-three">
                <MapPin size={15} />
              </div>

              <div className="how-location-dot dot-four">
                <MapPin size={15} />
              </div>

              <div className="how-vehicle">
                <Truck size={20} />
              </div>
            </div>

            <div className="how-workspace-footer">
              <div>
                <span>Stops</span>
                <strong>8</strong>
              </div>

              <div>
                <span>Distance</span>
                <strong>86.4 km</strong>
              </div>

              <div>
                <span>Load</span>
                <strong>72%</strong>
              </div>
            </div>
          </div>

          <div className="how-floating-order">
            <div className="how-floating-icon">
              <Package size={17} />
            </div>

            <div>
              <span>Next delivery</span>
              <strong>ORD0042</strong>
              <small>High priority · 14:30</small>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          OVERVIEW FLOW
          ===================================================== */}
      <section className="how-overview">
        <div className="how-overview-item">
          <div className="how-overview-icon green">
            <Package size={18} />
          </div>

          <div>
            <strong>Collect Orders</strong>
            <span>Delivery requirements</span>
          </div>
        </div>

        <ArrowRight className="how-overview-arrow" size={17} />

        <div className="how-overview-item">
          <div className="how-overview-icon blue">
            <Truck size={18} />
          </div>

          <div>
            <strong>Check Vehicles</strong>
            <span>Capacity & availability</span>
          </div>
        </div>

        <ArrowRight className="how-overview-arrow" size={17} />

        <div className="how-overview-item">
          <div className="how-overview-icon orange">
            <Route size={18} />
          </div>

          <div>
            <strong>Build Routes</strong>
            <span>Greedy route selection</span>
          </div>
        </div>

        <ArrowRight className="how-overview-arrow" size={17} />

        <div className="how-overview-item">
          <div className="how-overview-icon purple">
            <Map size={18} />
          </div>

          <div>
            <strong>Track Delivery</strong>
            <span>Live route visibility</span>
          </div>
        </div>
      </section>

      {/* =====================================================
          PROCESS
          ===================================================== */}
      <section className="how-process-section">
        <div className="how-section-heading">
          <span className="eyebrow">THE PROCESS</span>

          <h2>
            Four simple stages from
            <br />
            order to delivery.
          </h2>

          <p>
            The system keeps the route planning process structured
            so that orders, vehicles and delivery constraints are
            handled before a route is finalized.
          </p>
        </div>

        <div className="how-process-grid">
          <article className="how-process-card">
            <div className="how-process-card-top">
              <div className="how-process-icon how-process-icon-green">
                <Package size={21} />
              </div>

              <span>01</span>
            </div>

            <h3>Orders are collected</h3>

            <p>
              Delivery orders provide the destination, weight,
              priority, service time and delivery time window
              required for planning.
            </p>
          </article>

          <article className="how-process-card">
            <div className="how-process-card-top">
              <div className="how-process-icon how-process-icon-blue">
                <Truck size={21} />
              </div>

              <span>02</span>
            </div>

            <h3>Vehicles are checked</h3>

            <p>
              Available vehicles are evaluated using their
              capacity, current position, route-hour limit and
              operating cost.
            </p>
          </article>

          <article className="how-process-card">
            <div className="how-process-card-top">
              <div className="how-process-icon how-process-icon-orange">
                <Gauge size={21} />
              </div>

              <span>03</span>
            </div>

            <h3>Constraints are applied</h3>

            <p>
              The system checks whether an order can be added
              without exceeding vehicle capacity or violating
              important delivery constraints.
            </p>
          </article>

          <article className="how-process-card">
            <div className="how-process-card-top">
              <div className="how-process-icon how-process-icon-purple">
                <Zap size={21} />
              </div>

              <span>04</span>
            </div>

            <h3>Routes are optimized</h3>

            <p>
              The Greedy algorithm repeatedly selects a suitable
              next order using priority, distance, time and
              feasibility.
            </p>
          </article>

          <article className="how-process-card">
            <div className="how-process-card-top">
              <div className="how-process-icon how-process-icon-green">
                <Map size={21} />
              </div>

              <span>05</span>
            </div>

            <h3>Road routes are generated</h3>

            <p>
              Selected locations are connected using road-based
              routing so the driver receives a practical sequence
              rather than simple straight-line connections.
            </p>
          </article>

          <article className="how-process-card">
            <div className="how-process-card-top">
              <div className="how-process-icon how-process-icon-blue">
                <Clock3 size={21} />
              </div>

              <span>06</span>
            </div>

            <h3>Delivery is monitored</h3>

            <p>
              Customers, drivers and administrators receive
              appropriate route and delivery information throughout
              the delivery process.
            </p>
          </article>
        </div>
      </section>

      {/* =====================================================
          GREEDY ALGORITHM
          ===================================================== */}
      <section className="how-greedy-section">
        <div className="how-greedy-visual">
          <div className="greedy-card">
            <div className="greedy-header">
              <div>
                <span>NEXT STOP SELECTION</span>
                <strong>Vehicle V-01</strong>
              </div>

              <div className="greedy-status">
                <CircleDot size={10} />
                Evaluating
              </div>
            </div>

            <div className="greedy-candidates">
              <div className="greedy-candidate">
                <span className="candidate-number">01</span>

                <div className="candidate-details">
                  <strong>ORD0018</strong>
                  <span>Low priority · 8.4 km</span>
                </div>

                <strong className="candidate-score">0.64</strong>
              </div>

              <div className="greedy-candidate selected">
                <span className="candidate-number">02</span>

                <div className="candidate-details">
                  <strong>ORD0027</strong>
                  <span>High priority · 4.8 km</span>
                </div>

                <strong className="candidate-score">0.91</strong>
              </div>

              <div className="greedy-candidate">
                <span className="candidate-number">03</span>

                <div className="candidate-details">
                  <strong>ORD0031</strong>
                  <span>Normal priority · 7.1 km</span>
                </div>

                <strong className="candidate-score">0.72</strong>
              </div>
            </div>

            <div className="greedy-decision">
              <CheckCircle2 size={18} />

              <div>
                <span>GREEDY DECISION</span>
                <strong>ORD0027 selected as next stop</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="how-greedy-copy">
          <span className="eyebrow">CUSTOM GREEDY DSA</span>

          <h2>
            A practical decision
            <br />
            at every stop.
          </h2>

          <p>
            Instead of trying every possible route combination, the
            system evaluates feasible orders and chooses the most
            suitable next stop according to the project's routing
            priorities.
          </p>

          <div className="how-greedy-points">
            <div>
              <span className="greedy-point-icon">
                <ShieldCheck size={14} />
              </span>

              <div>
                <strong>Feasibility first</strong>
                <span>
                  Capacity and route constraints are checked before
                  selection.
                </span>
              </div>
            </div>

            <div>
              <span className="greedy-point-icon">
                <Zap size={14} />
              </span>

              <div>
                <strong>Priority aware</strong>
                <span>
                  Important orders can receive stronger preference.
                </span>
              </div>
            </div>

            <div>
              <span className="greedy-point-icon">
                <MapPin size={14} />
              </span>

              <div>
                <strong>Distance conscious</strong>
                <span>
                  Nearby feasible stops help reduce unnecessary
                  travel.
                </span>
              </div>
            </div>

            <div>
              <span className="greedy-point-icon">
                <Clock3 size={14} />
              </span>

              <div>
                <strong>Time-window aware</strong>
                <span>
                  Delivery timing is considered while selecting the
                  next stop.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          MAP / ROUTING
          ===================================================== */}
      <section className="how-map-section">
        <div className="how-map-copy">
          <span className="eyebrow">ROAD-BASED ROUTING</span>

          <h2>
            Routes that follow
            <br />
            actual roads.
          </h2>

          <p>
            After the delivery sequence is selected, the system
            uses OpenStreetMap-based routing to calculate practical
            road paths, distances and travel durations.
          </p>

          <div className="how-map-points">
            <div>
              <MapPin size={13} />
              Gujarat-wide locations
            </div>

            <div>
              <Route size={13} />
              Road geometry
            </div>

            <div>
              <Clock3 size={13} />
              Travel duration
            </div>

            <div>
              <Truck size={13} />
              Vehicle tracking
            </div>
          </div>

          <Link to="/map" className="btn btn-primary">
            Open Live Map
            <ArrowRight size={13} />
          </Link>
        </div>

        <div className="how-map-visual">
          <div className="how-map-board">
            <div className="how-map-grid" />

            <div className="how-map-road map-road-a" />
            <div className="how-map-road map-road-b" />
            <div className="how-map-road map-road-c" />

            <div className="how-map-marker map-marker-a">
              <MapPin size={14} />
            </div>

            <div className="how-map-marker map-marker-b">
              <MapPin size={14} />
            </div>

            <div className="how-map-marker map-marker-c">
              <MapPin size={14} />
            </div>

            <div className="how-map-truck">
              <Truck size={19} />
            </div>

            <div className="how-map-distance">
              <span>ROUTE DISTANCE</span>
              <strong>86.4 km</strong>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          ROLE-BASED WORKFLOW
          ===================================================== */}
      <section className="how-role-section">
        <div className="how-section-heading">
          <span className="eyebrow">FOR EVERY ROLE</span>

          <h2>
            Everyone gets the
            <br />
            information they need.
          </h2>

          <p>
            The same route system provides different views for
            customers, drivers and administrators.
          </p>
        </div>

        <div className="how-role-grid">
          {/* CUSTOMER */}
          <article className="how-role-card customer">
            <div className="how-role-icon">
              <UserRound size={22} />
            </div>

            <span className="how-role-label">CUSTOMER</span>

            <h3>Track your delivery</h3>

            <p>
              Customers can follow their own delivery without being
              exposed to other customers' private order information.
            </p>

            <div className="how-role-list">
              <span>
                <CheckCircle2 size={12} />
                Order status
              </span>

              <span>
                <CheckCircle2 size={12} />
                Expected delivery window
              </span>

              <span>
                <CheckCircle2 size={12} />
                Live ETA when available
              </span>

              <span>
                <CheckCircle2 size={12} />
                Distance remaining
              </span>
            </div>
          </article>

          {/* DRIVER */}
          <article className="how-role-card driver">
            <div className="how-role-icon">
              <Truck size={22} />
            </div>

            <span className="how-role-label">DRIVER</span>

            <h3>Follow the optimized route</h3>

            <p>
              Drivers receive their assigned stops, delivery
              sequence and vehicle-specific route information.
            </p>

            <div className="how-role-list">
              <span>
                <CheckCircle2 size={12} />
                Assigned orders
              </span>

              <span>
                <CheckCircle2 size={12} />
                Stop sequence
              </span>

              <span>
                <CheckCircle2 size={12} />
                Next-stop ETA
              </span>

              <span>
                <CheckCircle2 size={12} />
                Emergency access
              </span>
            </div>
          </article>

          {/* ADMIN */}
          <article className="how-role-card admin">
            <div className="how-role-icon">
              <Users size={22} />
            </div>

            <span className="how-role-label">ADMIN</span>

            <h3>Monitor the whole operation</h3>

            <p>
              Administrators can monitor orders, vehicles, routes
              and operational performance from one place.
            </p>

            <div className="how-role-list">
              <span>
                <CheckCircle2 size={12} />
                Fleet overview
              </span>

              <span>
                <CheckCircle2 size={12} />
                Route monitoring
              </span>

              <span>
                <CheckCircle2 size={12} />
                Delivery analytics
              </span>

              <span>
                <CheckCircle2 size={12} />
                Emergency monitoring
              </span>
            </div>
          </article>
        </div>
      </section>

      {/* =====================================================
          FINAL CTA
          ===================================================== */}
      <section className="how-final-cta">
        <div className="how-final-icon">
          <Route size={26} />
        </div>

        <div>
          <h2>Ready to make delivery routing simpler?</h2>

          <p>
            Create an account and manage orders, vehicles and
            optimized routes from one platform.
          </p>
        </div>

        <Link to="/signup" className="btn btn-primary">
          Get Started
          <ArrowRight size={14} />
        </Link>
      </section>

      {/* =====================================================
          FOOTER
          ===================================================== */}
      <footer className="public-page-footer">
        <div className="public-footer-brand">
          <span className="brand-mark">
            <Truck size={16} />
          </span>

          <div>
            <strong>Intelligent Route Optimization</strong>
            <span>Smarter delivery planning</span>
          </div>
        </div>

        <div className="public-footer-links">
          <Link to="/">Home</Link>
          <Link to="/features">Features</Link>
          <Link to="/how-it-works">How It Works</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </div>

        <span className="public-footer-copy">
          © 2026 IRO
        </span>
      </footer>
    </div>
  );
}