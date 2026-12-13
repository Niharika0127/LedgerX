import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../icons/Icon.jsx';
import './Sidebar.css';

const links = [
  ['dashboard', 'Dashboard', '/dashboard', 'dashboard'],
  ['finances', 'My Finances', '/finances', 'finances'],
  ['goals', 'Goals', '/goals', 'goals'],
  ['investments', 'Investments', '/investments', 'investments'],
  ['loans', 'Loans', '/loans', 'loans'],
  ['reports', 'Reports', '/reports', 'reports'],
  ['twin', 'Digital Twin', '/digital-twin', 'digital-twin'],
  ['simulation', 'Simulation', '/simulation', 'simulation'],
  ['projection', 'Projection', '/projection', 'projection'],
  ['risk', 'Risk Centre', '/risk', 'risk'],
  ['advisor', 'AI Advisor', '/advisor', 'advisor'],
  ['timeline', 'Timeline', '/timeline', 'timeline'],
];

export default function Sidebar({ activePage }) {
  return (
    <aside className="dashboard-sidebar">
      <Link to="/dashboard" className="logo dashboard-logo" aria-label="LedgerX Dashboard">
        <span className="logo-icon">L</span>
        <span>
          Ledger<span>X</span>
        </span>
      </Link>
      <nav className="sidebar-menu" aria-label="Main navigation">
        {links.map(([icon, label, href, key]) => (
          <Link
            key={key}
            to={href}
            title={label}
            aria-label={label}
            aria-current={activePage === key ? 'page' : undefined}
            className={`sidebar-link ${activePage === key ? 'active' : ''}`}
          >
            <Icon name={icon} size={17} />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <Link
          to="/settings"
          className={`sidebar-link ${activePage === 'settings' ? 'active' : ''}`}
        >
          <Icon name="settings" size={17} />
          <span>Settings</span>
        </Link>
        <Link to="/logout" className="sidebar-link logout-link">
          <Icon name="logout" size={17} />
          <span>Log out</span>
        </Link>
      </div>
    </aside>
  );
}
