import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Camera,
  Cpu,
  Globe2,
  Recycle,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import ImageScroll from '../assets/reuseComponents/ImageScroll';
import '../styles/Home.css';

const Home = () => {
  const isAuthenticated = Boolean(localStorage.getItem('token'));

  return (
    <div className="home-page">
      <section className="home-hero">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="home-hero-badge">
            <Sparkles size={14} /> Smart E-Waste Detection &amp; Recycling
          </span>
          <h1 className="home-hero-title">Welcome to E-Waste Management Platform</h1>
          <p className="home-hero-subtitle">
            Snap a photo of discarded electronics, identify recyclable e-waste categories
            with AI assistance, log pickup locations, and track your real CO₂ savings.
          </p>

          <div className="home-hero-actions">
            <Link to={isAuthenticated ? '/report' : '/register'} className="ew-btn ew-btn-primary">
              {isAuthenticated ? 'Report E-Waste Now' : 'Get Started Free'}
              <ArrowRight size={17} />
            </Link>
            <Link to={isAuthenticated ? '/rewards' : '/login'} className="ew-btn ew-btn-secondary">
              {isAuthenticated ? 'View My Rewards' : 'Sign In'}
            </Link>
          </div>

          <div className="home-hero-stats">
            <div className="home-stat-chip">
              <strong>10 Classes</strong>
              <span>Batteries, PCBs, Phones &amp; more</span>
            </div>
            <div className="home-stat-chip">
              <strong>CO₂ Tracked</strong>
              <span>Per-device impact scoring</span>
            </div>
            <div className="home-stat-chip">
              <strong>Eco Badges</strong>
              <span>Milestones for verified reports</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55 }}
        >
          <ImageScroll />
        </motion.div>
      </section>

      <section className="home-section">
        <div className="home-section-header">
          <h2>How eWasteCare Works</h2>
          <p>Turn unused electronics into recovered resources in three simple steps.</p>
        </div>

        <div className="home-steps-grid">
          <div className="home-step-card">
            <div className="home-step-icon">
              <Camera size={22} />
            </div>
            <h3>1. Capture &amp; Locate</h3>
            <p>
              Take a photo or upload images of your e-waste and auto-detect your GPS
              coordinates or enter your pickup address manually.
            </p>
          </div>
          <div className="home-step-card">
            <div className="home-step-icon">
              <Cpu size={22} />
            </div>
            <h3>2. Instant Classification</h3>
            <p>
              Our detection pipeline classifies items like keyboards, batteries, mobiles,
              PCBs, televisions, and appliances with confidence scoring.
            </p>
          </div>
          <div className="home-step-card">
            <div className="home-step-icon">
              <Award size={22} />
            </div>
            <h3>3. Track Impact &amp; Earn Badges</h3>
            <p>
              Submit reports, follow pickup status from pending to completed, and unlock
              eco milestones based on CO₂ emissions saved.
            </p>
          </div>
        </div>
      </section>

      <section className="home-section">
        <div className="home-articles-grid">
          <AnimatedSection
            title="About E-Waste"
            icon={<Globe2 size={22} />}
          >
            <p>
              E-waste recycling protects both human health and the environment. Most materials
              inside computers and smartphones come from non-renewable minerals; recovering
              these materials keeps essential supply chains resilient while reducing mining impact.
            </p>
            <p>
              For example, lithium is widely used in rechargeable batteries for electric
              vehicles and consumer electronics. Recycling lithium-ion batteries returns
              valuable supply to the market and lowers manufacturing emissions.
            </p>
          </AnimatedSection>

          <AnimatedSection
            title="How Is E-Waste Recycling Done?"
            icon={<Recycle size={22} />}
          >
            <p>
              The process begins with manual sorting by device type and model. Functional
              components are extracted for reuse, while non-functional electronics move into
              de-manufacturing to safely remove hazardous items like batteries and toners.
            </p>
            <p>
              Next, shredded materials undergo magnetic separation for iron and steel, Eddy
              Current separation for non-ferrous metals, and density separation in water to
              isolate plastics from glass before refined materials are returned to industry.
            </p>
          </AnimatedSection>

          <AnimatedSection
            title="Current Recycling Challenges"
            icon={<ShieldAlert size={22} />}
          >
            <p>
              Modern electronics are built slimmer with glued batteries, making disassembly
              more labor-intensive and exposing informal workers to toxic substances when
              not handled in certified facilities.
            </p>
            <div className="home-callout-strip">
              <div className="home-callout-box">
                <strong>17.4%</strong>
                <span>Documented global e-waste recycled (Statista, 2019)</span>
              </div>
              <div className="home-callout-box">
                <strong>US$57B+</strong>
                <span>Estimated raw material value in discarded e-waste</span>
              </div>
              <div className="home-callout-box">
                <strong>10 / 60</strong>
                <span>Chemical elements routinely recovered mechanically</span>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      <Footer />
    </div>
  );
};

const AnimatedSection = ({ title, icon, children }) => (
  <motion.article
    className="home-article-card"
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.2 }}
    transition={{ duration: 0.45 }}
  >
    <div className="home-article-top">
      <div className="home-step-icon" style={{ marginBottom: 0 }}>
        {icon}
      </div>
      <h2>{title}</h2>
    </div>
    {children}
  </motion.article>
);

const Footer = () => (
  <footer className="home-footer">
    <div className="home-footer-inner">
      <div className="home-footer-brand">
        <strong>eWasteCare</strong>
        <p>&copy; {new Date().getFullYear()} E-Waste Management Platform. Designed by Palanisamy.</p>
      </div>
      <div className="home-footer-links">
        <Link to="/">Home</Link>
        <Link to="/report">Report E-Waste</Link>
        <Link to="/rewards">Rewards</Link>
        <Link to="/profile">Profile</Link>
      </div>
    </div>
  </footer>
);

export default Home;
