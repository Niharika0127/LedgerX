import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar/Navbar.jsx';
import Icon from '../../components/icons/Icon.jsx';

function Page() {
  const navigate = useNavigate();

  useEffect(() => {
    document.body.className = '';
    return () => {
      document.body.className = '';
    };
  }, []);

  return (
    <>
      <Navbar variant="home" />
      <section className="hero" id="home">
        <div className="hero-content">
          <div className="badge">
            <span className="dot" />
            Your Financial Future, Simulated
          </div>
          <h1>
            Meet Your
            <span>Financial Twin.</span>
          </h1>
          <p>
            LedgerX creates a digital version of your financial life and lets you
            explore how today&apos;s decisions could shape your financial future.
          </p>
          <div className="hero-buttons">
            <Link className="primary-btn" to="/register">
              Build Your Financial Twin
              <span>→</span>
            </Link>
            <a className="secondary-btn" href="#features">
              Explore LedgerX
            </a>
          </div>
          <div className="trust">
            <div className="avatars">
              <div>R</div>
              <div>A</div>
              <div>S</div>
              <div>+</div>
            </div>
            <p>Designed for smarter personal financial decisions</p>
          </div>
        </div>
        <div className="hero-dashboard">
          <div className="dashboard-top">
            <div>
              <span className="small-text">Sample Preview</span>
              <h3>Your Financial Twin</h3>
            </div>
          </div>
          <div className="dashboard-cards">
            <div className="mini-card">
              <span>Net Worth</span>
              <h2>₹12.48L</h2>
              <small className="positive">Illustrative preview</small>
            </div>
            <div className="mini-card">
              <span>Financial Health</span>
              <div className="health-score">
                <strong>82</strong>
                <span>/100</span>
              </div>
              <div className="progress">
                <div />
              </div>
            </div>
          </div>
          <div className="chart-card">
            <div className="chart-header">
              <div>
                <span>Net Worth Growth</span>
                <h3>₹12,48,000</h3>
              </div>
              <span className="year">1Y</span>
            </div>
            <div className="chart">
              <div className="line line1" />
              <div className="line line2" />
              <div className="line line3" />
              <svg preserveAspectRatio="none" viewBox="0 0 500 180">
                <defs>
                  <linearGradient id="chartGradient" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity=".35" />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 150 C50 145 65 125 105 130 C145 135 160 100 205 108 C250 115 265 75 310 85 C350 95 365 55 405 65 C440 72 460 30 500 20 L500 180 L0 180 Z"
                  fill="url(#chartGradient)"
                />
                <path
                  d="M0 150 C50 145 65 125 105 130 C145 135 160 100 205 108 C250 115 265 75 310 85 C350 95 365 55 405 65 C440 72 460 30 500 20"
                  fill="none"
                  stroke="#9b7cff"
                  strokeWidth="3"
                />
              </svg>
              <div className="chart-labels">
                <span>Jan</span>
                <span>Mar</span>
                <span>May</span>
                <span>Jul</span>
                <span>Sep</span>
                <span>Nov</span>
              </div>
            </div>
          </div>
          <div className="simulation-preview">
            <div>
              <span>Quick Simulation</span>
              <h3>What if I save more monthly?</h3>
            </div>
            <button type="button" onClick={() => navigate('/register')}>
              Simulate →
            </button>
          </div>
        </div>
      </section>
      <section className="features-section" id="features">
        <div className="section-heading">
          <span className="section-tag">POWERFUL FEATURES</span>
          <h2>
            Understand your money.
            <span>Shape your future.</span>
          </h2>
          <p>
            LedgerX goes beyond tracking expenses. It helps you understand your
            entire financial ecosystem.
          </p>
        </div>
        <div className="features-grid">
          <div className="feature-card large">
            <div className="feature-icon">
              <Icon name="twin" size={24} />
            </div>
            <h3>Financial Digital Twin</h3>
            <p>
              Build a living digital representation of your income, expenses,
              assets, liabilities and goals.
            </p>
            <Link to="/register">Explore Digital Twin →</Link>
          </div>
          <div className="feature-card">
            <div className="feature-icon">
              <Icon name="simulation" size={24} />
            </div>
            <h3>Simulation Lab</h3>
            <p>Test major financial decisions before making them.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">
              <Icon name="projection" size={24} />
            </div>
            <h3>Future Projection</h3>
            <p>See where your finances could be 1, 5 or 10 years from now.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">
              <Icon name="advisor" size={24} />
            </div>
            <h3>AI Financial Advisor</h3>
            <p>Get rule-based insights derived from your financial twin.</p>
          </div>
        </div>
      </section>
      <section className="simulation-section" id="simulation">
        <div className="simulation-text">
          <span className="section-tag">SIMULATION LAB</span>
          <h2>
            What happens if
            <span>everything changes?</span>
          </h2>
          <p>
            Life doesn&apos;t follow a fixed plan. LedgerX lets you experiment with
            different financial scenarios and understand their possible impact.
          </p>
          <Link className="primary-btn" to="/register">
            Start Simulating →
          </Link>
        </div>
        <div className="scenario-box">
          <div className="scenario-header">
            <span>SAMPLE SCENARIO</span>
            <span className="scenario-status">ILLUSTRATIVE</span>
          </div>
          <h3>What if I buy a ₹12L car?</h3>
          <div className="scenario-values">
            <div>
              <span>Current Net Worth</span>
              <strong>₹12.48L</strong>
            </div>
            <div className="arrow">→</div>
            <div>
              <span>Projected Net Worth</span>
              <strong>₹9.84L</strong>
            </div>
          </div>
          <div className="impact">
            <span>Financial Health</span>
            <div className="impact-bar">
              <div />
            </div>
            <strong>82 → 71</strong>
          </div>
        </div>
      </section>
      <section className="cta">
        <div className="cta-content">
          <span className="section-tag">YOUR FUTURE STARTS TODAY</span>
          <h2>
            Don&apos;t just manage money.
            <span>Understand it.</span>
          </h2>
          <p>
            Create your Financial Digital Twin and start exploring the decisions
            that shape your future.
          </p>
          <Link className="primary-btn" to="/register">
            Create Your Financial Twin →
          </Link>
        </div>
      </section>
      <footer>
        <div className="logo">
          <div className="logo-icon">L</div>
          <span>
            Ledger<span>X</span>
          </span>
        </div>
        <p>© 2026 LedgerX. Financial decisions, simulated smarter.</p>
        <div className="footer-links">
          <Link to="/login">Sign in</Link>
          <Link to="/register">Register</Link>
        </div>
      </footer>
    </>
  );
}

export default Page;
