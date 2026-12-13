import React from 'react';
import { Link } from 'react-router-dom';
import './Navbar.css';

function Navbar({ variant = 'home', statusText }) {
  const variants = {
    home: { links: true, question: null, action: ['Get Started', '/register'], loginAction: ['Log in', '/login'] },
    login: { question: "Don't have an account?", action: ['Create Account', '/register'] },
    register: { question: 'Already have an account?', action: ['Sign In', '/login'] },
    onboarding: { question: statusText || 'Financial Profile Setup', action: null },
  };
  const current = variants[variant] || variants.home;

  return (
    <header className="navbar">
      <Link to="/" className="logo">
        <div className="logo-icon">L</div>
        <span>
          Ledger<span>X</span>
        </span>
      </Link>
      {current.links && (
        <nav aria-label="Landing navigation">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#simulation">Simulation</a>
        </nav>
      )}
      <div className="nav-buttons">
        {current.question && <span className={`${variant}-question`}>{current.question}</span>}
        {current.loginAction && (
          <Link to={current.loginAction[1]} className="login-btn">
            {current.loginAction[0]}
          </Link>
        )}
        {current.action && (
          <Link to={current.action[1]} className="signup-btn">
            {current.action[0]}
          </Link>
        )}
      </div>
    </header>
  );
}

export default Navbar;
