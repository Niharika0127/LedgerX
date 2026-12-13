import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import Icon from './icons/Icon.jsx';
import { useFinance } from '../context/FinanceContext.jsx';
import {
  resolveUserDisplayName,
  getUserInitials,
  formatCurrency,
} from '../utils/userIdentity.js';
import { getAdvisorRecommendations } from '../utils/phase4Insights.jsx';

const nav = [
  ['dashboard', 'Dashboard', '/dashboard'],
  ['finances', 'My Finances', '/finances'],
  ['goals', 'Goals', '/goals'],
  ['investments', 'Investments', '/investments'],
  ['loans', 'Loans', '/loans'],
  ['reports', 'Reports', '/reports'],
  ['digital-twin', 'Digital Twin', '/digital-twin'],
  ['simulation', 'Simulation', '/simulation'],
  ['projection', 'Projection', '/projection'],
  ['risk', 'Risk Centre', '/risk'],
  ['advisor', 'AI Advisor', '/advisor'],
  ['timeline', 'Timeline', '/timeline'],
];

export function RefShell({ active, title, subtitle, action, children }) {
  const { authUser, financeData, calculations } = useFinance();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState(false);

  const displayName = resolveUserDisplayName(authUser, financeData.profile);
  const initials = getUserInitials(displayName);
  const alerts = getAdvisorRecommendations(
    financeData,
    calculations,
    financeData.currency || 'INR'
  );

  return (
    <div className="ref-app">
      <aside className="ref-sidebar">
        <Link className="ref-brand" to="/dashboard">
          <span className="ref-brandmark">
            <Icon name="wallet" size={18} />
          </span>
          Ledger<span>X</span>
        </Link>
        <nav aria-label="Primary navigation">
          {nav.map(([key, label, path]) => (
            <NavLink
              key={key}
              to={path}
              className={({ isActive }) =>
                `ref-nav ${active === key || (isActive && active === key) ? 'selected' : ''}`
              }
            >
              <Icon name={key} size={16} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="ref-sidebar-bottom">
          <NavLink
            to="/settings"
            className={`ref-nav ${active === 'settings' ? 'selected' : ''}`}
          >
            <Icon name="settings" size={16} />
            <span>Settings</span>
          </NavLink>
          <Link to="/logout" className="ref-nav ref-logout">
            <Icon name="logout" size={16} />
            <span>Log out</span>
          </Link>
        </div>
      </aside>
      <main className="ref-main">
        <header className="ref-topbar">
          <div className="ref-search">
            <Icon name="search" size={15} />
            <input
              placeholder="Search anything…"
              aria-label="Search pages"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const q = e.target.value.toLowerCase().trim();
                  const found = nav.find((x) => x[1].toLowerCase().includes(q));
                  if (found) navigate(found[2]);
                  else if (q.includes('setting')) navigate('/settings');
                }
              }}
            />
          </div>
          <div className="ref-topbar-right">
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="ref-bell"
                aria-label="Notifications"
                aria-expanded={notifications}
                onClick={() => setNotifications((v) => !v)}
              >
                <Icon name="bell" size={17} />
                {alerts.length > 0 && <span className="ref-bell-badge">{alerts.length}</span>}
              </button>
              {notifications && (
                <div className="ref-notice" role="region" aria-label="Notifications">
                  <b>Notifications</b>
                  {alerts.slice(0, 3).map((item, i) => (
                    <p key={i}>
                      <strong>{item.title}:</strong> {item.detail}
                    </p>
                  ))}
                  <small>Records are saved locally for {displayName}.</small>
                </div>
              )}
            </div>
            <Link
              to="/settings"
              className="ref-user-chip"
              title={`${displayName} · Account Settings`}
            >
              <span className="ref-avatar">{initials}</span>
              <span className="ref-user-name">{displayName}</span>
            </Link>
          </div>
        </header>
        <div className="ref-heading">
          <div>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
          {action}
        </div>
        {children}
      </main>
    </div>
  );
}

export function Card({ title, extra, children, className = '' }) {
  return (
    <section className={`ref-card ${className}`}>
      {(title || extra) && (
        <div className="ref-card-head">
          <h2>{title}</h2>
          {extra}
        </div>
      )}
      {children}
    </section>
  );
}

export function Metric({ label, value, icon, tone = 'cyan', detail }) {
  return (
    <article className="ref-metric">
      <span className={`ref-metric-icon ${tone}`}>
        <Icon name={icon} size={18} />
      </span>
      <div>
        <small>{label}</small>
        <strong>{value}</strong>
        {detail && <em>{detail}</em>}
      </div>
    </article>
  );
}

export const money = (v, currency = 'INR') =>
  formatCurrency(v, currency, { maximumFractionDigits: 0 });
