import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ThemeToggle from '../../components/ThemeToggle/ThemeToggle';
import './Landing.css';

export const Landing = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  return (
    <div className="landing-page">
      {/* Landing Navbar */}
      <nav className="landing-nav glass">
        <div className="landing-nav-left">
          <span className="brand-logo">📝</span>
          <span className="brand-name">SmartNotes</span>
        </div>
        <div className="landing-nav-right">
          <ThemeToggle />
          {isAuthenticated ? (
            <Link to="/dashboard" className="btn btn-primary btn-sm">
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="landing-nav-link">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <header className="landing-hero animate-fade-in">
        <div className="hero-badge">Smart Note Taking Workspace</div>
        <h1 className="hero-title">
          Your thoughts, organized. <br />
          <span>Beautifully simple.</span>
        </h1>
        <p className="hero-subtitle">
          An elegant personal workspace to capture ideas, draft markdown, organize tasks by category, and access your notes securely on any device.
        </p>
        
        <div className="hero-cta-group">
          {isAuthenticated ? (
            <button className="btn btn-primary btn-lg" onClick={() => navigate('/dashboard')}>
              Go to My Workspace &rarr;
            </button>
          ) : (
            <>
              <button className="btn btn-primary btn-lg" onClick={() => navigate('/register')}>
                Get Started Free
              </button>
              <button className="btn btn-secondary btn-lg" onClick={() => navigate('/login')}>
                Sign In
              </button>
            </>
          )}
        </div>
      </header>

      {/* Features Grid */}
      <section className="landing-features">
        <div className="section-header">
          <h2>Core Workspace Features</h2>
          <p>Everything you need to stay organized without the clutter</p>
        </div>

        <div className="features-grid-layout">
          <div className="card feature-card card-hover">
            <div className="feature-icon">✏️</div>
            <h3>Markdown Support</h3>
            <p>Write freely. Format note text using headers, bolding, bullet points, and code block formatting securely.</p>
          </div>

          <div className="card feature-card card-hover">
            <div className="feature-icon">📌</div>
            <h3>Anchor Pinned Notes</h3>
            <p>Anchor crucial workflows, daily tasks, or quick shortcuts directly to the top of your workspace layout.</p>
          </div>

          <div className="card feature-card card-hover">
            <div className="feature-icon">🔍</div>
            <h3>Fuzzy Filter & Search</h3>
            <p>Perform partial-text search and filter by category (Work, Personal, Study) and status (Active, Archived, Draft).</p>
          </div>

          <div className="card feature-card card-hover">
            <div className="feature-icon">🌓</div>
            <h3>Dual Theme Modes</h3>
            <p>Toggle seamlessly between light mode and a deep, neutral-black dark theme that's easy on the eyes.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <p>&copy; {new Date().getFullYear()} SmartNotes Workspace. Built with React, Redux, and TanStack Query.</p>
      </footer>
    </div>
  );
};

export default Landing;
