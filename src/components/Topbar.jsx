import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useFinance } from '../context/FinanceContext.jsx';
import {
  resolveUserDisplayName,
  getUserInitials,
} from '../utils/userIdentity.js';
import { getAdvisorRecommendations } from '../utils/phase4Insights.jsx';
import Icon from './icons/Icon.jsx';

const destinations = [
  ['dashboard', '/dashboard'],
  ['home', '/dashboard'],
  ['finance', '/finances'],
  ['transaction', '/finances'],
  ['goal', '/goals'],
  ['invest', '/investments'],
  ['loan', '/loans'],
  ['emi', '/loans'],
  ['report', '/reports'],
  ['twin', '/digital-twin'],
  ['simulation', '/simulation'],
  ['projection', '/projection'],
  ['risk', '/risk'],
  ['advisor', '/advisor'],
  ['timeline', '/timeline'],
  ['setting', '/settings'],
  ['profile', '/settings'],
];

export default function Topbar() {
  const navigate = useNavigate();
  const { authUser, financeData, calculations } = useFinance();
  const [openNotice, setOpenNotice] = useState(false);

  const name = resolveUserDisplayName(authUser, financeData.profile);
  const initials = getUserInitials(name);
  const alerts = getAdvisorRecommendations(
    financeData,
    calculations,
    financeData.currency || 'INR'
  );

  const handleSearch = (event) => {
    if (event.key !== 'Enter') return;
    const query = event.currentTarget.value.toLowerCase().trim();
    const match = destinations.find(([term]) => query.includes(term));
    if (match) navigate(match[1]);
  };

  return (
    <header className="lx-topbar">
      <label className="lx-search">
        <Icon name="search" size={16} />
        <input
          aria-label="Search LedgerX"
          placeholder="Search pages, goals, loans, reports…"
          onKeyDown={handleSearch}
        />
      </label>
      <div className="lx-top-actions">
        <div style={{ position: 'relative' }}>
          <button
            className="lx-notification"
            type="button"
            aria-label="Notifications"
            aria-expanded={openNotice}
            onClick={() => setOpenNotice((v) => !v)}
          >
            <Icon name="bell" size={18} />
            {alerts.length > 0 && <i>{alerts.length}</i>}
          </button>
          {openNotice && (
            <div className="ref-notice" role="region" aria-label="Notifications">
              <b>Financial Alerts</b>
              {alerts.slice(0, 3).map((item, idx) => (
                <p key={idx}>
                  <strong>{item.title}:</strong> {item.detail}
                </p>
              ))}
              <small>Updated live from your LedgerX records.</small>
            </div>
          )}
        </div>
        <Link to="/settings" className="lx-user" title={`${name} · Profile & Settings`}>
          <span>{initials}</span>
          <strong>{name}</strong>
          <Icon name="chevron-down" size={14} />
        </Link>
      </div>
    </header>
  );
}
