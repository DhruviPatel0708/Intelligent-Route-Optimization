import {
  ArrowRight,
  Boxes,
  Calculator,
  CarFront,
  CheckCircle2,
  Clock3,
  Gauge,
  Map,
  MapPinned,
  PackageCheck,
  Route,
  ShieldAlert,
  Truck,
  Users,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";

interface FeatureItem {
  icon: typeof Route;
  title: string;
  description: string;
  tone: "green" | "blue" | "orange" | "purple" | "peach";
}

const features: FeatureItem[] = [
  {
    icon: Route,
    title: "Smart Route Planning",
    description:
      "Create practical delivery routes by considering distance, priority, capacity and delivery constraints.",
    tone: "green",
  },
  {
    icon: Zap,
    title: "Greedy DSA Route Optimization",
    description:
      "Use a custom Greedy DSA approach to select the next suitable delivery stop based on operational constraints.",
    tone: "blue",
  },
  {
    icon: Truck,
    title: "Vehicle Capacity Management",
    description:
      "Keep vehicle assignments within available carrying capacity while distributing delivery loads efficiently.",
    tone: "orange",
  },
  {
    icon: Gauge,
    title: "Priority Handling",
    description:
      "Give important and urgent deliveries the attention they require while maintaining route feasibility.",
    tone: "purple",
  },
  {
    icon: Clock3,
    title: "Time Window Handling",
    description:
      "Plan deliveries around customer time windows and help drivers reach stops at suitable times.",
    tone: "peach",
  },
  {
    icon: MapPinned,
    title: "Distance Calculation",
    description:
      "Calculate practical road distances between vehicles, delivery locations and route stops.",
    tone: "green",
  },
  {
    icon: Calculator,
    title: "Route Cost Estimation",
    description:
      "Estimate route costs using route distance and the configured vehicle cost per kilometer.",
    tone: "blue",
  },
  {
    icon: Map,
    title: "Interactive Gujarat Map",
    description:
      "Explore delivery operations across Gujarat using an interactive OpenStreetMap-based interface.",
    tone: "orange",
  },
  {
    icon: Boxes,
    title: "Order Management",
    description:
      "View and manage delivery orders with location, weight, priority, status and time-window information.",
    tone: "purple",
  },
  {
    icon: CarFront,
    title: "Vehicle Management",
    description:
      "Monitor vehicles, capacity, availability, location, operating limits and current status.",
    tone: "peach",
  },
  {
    icon: Users,
    title: "Driver Management",
    description:
      "Keep driver assignments connected with vehicles and delivery operations.",
    tone: "green",
  },
  {
    icon: ShieldAlert,
    title: "Emergency Delivery Handling",
    description:
      "Provide a dedicated workflow for urgent situations and emergency delivery requirements.",
    tone: "blue",
  },
  {
    icon: PackageCheck,
    title: "Delivery Tracking",
    description:
      "Follow delivery progress, current status, destination and vehicle information where available.",
    tone: "orange",
  },
  {
    icon: Route,
    title: "Route Monitoring",
    description:
      "Monitor planned and active routes, stops, distance, duration, load and estimated cost.",
    tone: "purple",
  },
  {
    icon: Clock3,
    title: "Expected Delivery / ETA",
    description:
      "Present expected delivery windows and live arrival estimates when the required route information is available.",
    tone: "peach",
  },
];

function FeatureIcon({
  icon: Icon,
  tone,
}: {
  icon: FeatureItem["icon"];
  tone: FeatureItem["tone"];
}) {
  return (
    <div className={`features-icon features-icon-${tone}`}>
      <Icon size={21} strokeWidth={2} />
    </div>
  );
}

export default function FeaturesPage() {
  return (
    <main className="features-page">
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

          <Link to="/features" className="public-page-link-active">
            Features
          </Link>

          <Link to="/how-it-works">How It Works</Link>

          <Link to="/about">About</Link>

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

      <section className="features-hero">
        <div className="features-hero-copy">
          <span className="eyebrow">POWERFUL FEATURES</span>

          <h1>
            Everything you need for
            <br />
            smarter delivery operations.
          </h1>

          <p>
            Intelligent Route Optimization brings orders, vehicles, routes,
            maps and delivery visibility together in one practical logistics
            platform.
          </p>

          <div className="features-hero-actions">
            <Link to="/signup" className="btn btn-primary">
              Get started
              <ArrowRight size={16} />
            </Link>

            <Link to="/how-it-works" className="btn btn-soft">
              See how it works
            </Link>
          </div>
        </div>

        <div className="features-hero-visual">
          <div className="features-visual-map">
            <div className="features-road features-road-a" />
            <div className="features-road features-road-b" />
            <div className="features-road features-road-c" />

            <div className="features-map-pin pin-a">
              <MapPinned size={17} />
            </div>

            <div className="features-map-pin pin-b">
              <MapPinned size={17} />
            </div>

            <div className="features-map-pin pin-c">
              <MapPinned size={17} />
            </div>

            <div className="features-mini-truck">
              <Truck size={25} />
            </div>

            <div className="features-route-card">
              <div className="features-route-card-icon">
                <Route size={17} />
              </div>

              <div>
                <span>Optimized route</span>
                <strong>32 km</strong>
              </div>
            </div>

            <div className="features-delivery-card">
              <span>Delivery progress</span>

              <strong>12 / 15</strong>

              <div>
                <span />
              </div>

              <small>On route</small>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          QUICK BENEFITS
         ===================================================== */}

      <section className="features-benefits">
        <div>
          <CheckCircle2 size={17} />
          <span>Priority-aware planning</span>
        </div>

        <div>
          <CheckCircle2 size={17} />
          <span>Capacity-aware assignment</span>
        </div>

        <div>
          <CheckCircle2 size={17} />
          <span>Road-based routing</span>
        </div>

        <div>
          <CheckCircle2 size={17} />
          <span>Role-based operations</span>
        </div>
      </section>

      {/* =====================================================
          FEATURE GRID
         ===================================================== */}

      <section className="features-list-section">
        <div className="features-section-heading">
          <span className="eyebrow">CORE CAPABILITIES</span>

          <h2>
            Everything working together
            <br />
            for better delivery decisions.
          </h2>

          <p>
            Each part of the platform focuses on a specific operational
            requirement while keeping the overall workflow simple.
          </p>
        </div>

        <div className="features-grid">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <article
                key={feature.title}
                className="feature-page-card"
              >
                <div className="feature-card-top">
                  <FeatureIcon icon={Icon} tone={feature.tone} />

                  <span className="feature-card-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <h3>{feature.title}</h3>

                <p>{feature.description}</p>

                <span className="feature-card-arrow">
                  <ArrowRight size={15} />
                </span>
              </article>
            );
          })}
        </div>
      </section>

      {/* =====================================================
          ROUTE OPTIMIZATION EXPLANATION
         ===================================================== */}

      <section className="features-optimization">
        <div className="features-optimization-visual">
          <div className="optimization-panel">
            <div className="optimization-panel-header">
              <div>
                <span>Route planning</span>
                <strong>Greedy selection</strong>
              </div>

              <div className="optimization-status">
                <span />
                Active
              </div>
            </div>

            <div className="optimization-route">
              <div className="optimization-stop completed">
                <span>1</span>

                <div>
                  <strong>Vehicle start</strong>
                  <small>Current location</small>
                </div>
              </div>

              <div className="optimization-connector" />

              <div className="optimization-stop selected">
                <span>2</span>

                <div>
                  <strong>High priority order</strong>
                  <small>Selected next</small>
                </div>
              </div>

              <div className="optimization-connector" />

              <div className="optimization-stop">
                <span>3</span>

                <div>
                  <strong>Nearest feasible stop</strong>
                  <small>Capacity checked</small>
                </div>
              </div>

              <div className="optimization-connector" />

              <div className="optimization-stop">
                <span>4</span>

                <div>
                  <strong>Next delivery</strong>
                  <small>Time window checked</small>
                </div>
              </div>
            </div>

            <div className="optimization-footer">
              <span>Distance</span>
              <strong>32.4 km</strong>

              <span>Load</span>
              <strong>72%</strong>
            </div>
          </div>
        </div>

        <div className="features-optimization-copy">
          <span className="eyebrow">ROUTE INTELLIGENCE</span>

          <h2>
            Practical optimization,
            <br />
            not unnecessary complexity.
          </h2>

          <p>
            The project uses a custom Greedy DSA approach to build delivery
            routes. The system evaluates the available delivery candidates
            and selects suitable next stops using the project's operational
            constraints.
          </p>

          <div className="optimization-points">
            <div>
              <CheckCircle2 size={17} />
              <span>Priority is considered.</span>
            </div>

            <div>
              <CheckCircle2 size={17} />
              <span>Vehicle capacity is checked.</span>
            </div>

            <div>
              <CheckCircle2 size={17} />
              <span>Time-window feasibility is considered.</span>
            </div>

            <div>
              <CheckCircle2 size={17} />
              <span>Distance and detour are evaluated.</span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          MAP / OPERATIONS
         ===================================================== */}

      <section className="features-map-section">
        <div className="features-map-copy">
          <span className="eyebrow">GUJARAT-WIDE VISIBILITY</span>

          <h2>
            See delivery operations
            <br />
            on the map.
          </h2>

          <p>
            Use OpenStreetMap, Leaflet and OSRM road geometry to visualize
            delivery locations and practical road routes across Gujarat.
          </p>

          <div className="map-capability-list">
            <div>
              <MapPinned size={16} />
              <span>Delivery locations</span>
            </div>

            <div>
              <Truck size={16} />
              <span>Current vehicle locations</span>
            </div>

            <div>
              <Route size={16} />
              <span>Actual road routes</span>
            </div>

            <div>
              <Clock3 size={16} />
              <span>ETA and route progress</span>
            </div>
          </div>

          <Link to="/map" className="btn btn-primary">
            Open live map
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="features-gujarat-visual">
          <div className="gujarat-map-shape">
            <div className="gujarat-route route-1" />
            <div className="gujarat-route route-2" />
            <div className="gujarat-route route-3" />

            <span className="gujarat-point point-1" />
            <span className="gujarat-point point-2" />
            <span className="gujarat-point point-3" />
            <span className="gujarat-point point-4" />
            <span className="gujarat-point point-5" />

            <div className="gujarat-label">
              <Map size={15} />
              Gujarat delivery network
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          CTA
         ===================================================== */}

      <section className="features-cta">
        <div className="features-cta-icon">
          <Truck size={30} />
        </div>

        <div>
          <span className="eyebrow">READY TO GET STARTED?</span>

          <h2>Build better delivery routes.</h2>

          <p>
            Organize orders, vehicles and routes in one simple workspace.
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