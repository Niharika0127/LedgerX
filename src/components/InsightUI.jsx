import React from 'react';
import { Link } from 'react-router-dom';
import Sidebar from './Sidebar/Sidebar.jsx';
import Icon from './icons/Icon.jsx';
import Topbar from './Topbar.jsx';
import { useFinance } from '../context/FinanceContext.jsx';
import {
  resolveUserDisplayName,
  resolveFirstName,
  formatCurrency,
} from '../utils/userIdentity.js';

export function InsightLayout({ activePage, eyebrow, title, children }) {
  const { authUser, financeData, calculations } = useFinance();
  const fullName = resolveUserDisplayName(authUser, financeData.profile);
  const firstName = resolveFirstName(authUser, financeData.profile);
  const month = new Intl.DateTimeFormat('en-IN', {
    month: 'long',
    year: 'numeric',
  }).format(new Date());
  const netWorth = Number(calculations?.netWorth ?? 0);
  const currency = financeData.currency || 'INR';

  return (
    <div className="dashboard-page">
      <Sidebar activePage={activePage} />
      <main className="dashboard-main">
        <Topbar />
        <header className="dashboard-header">
          <div>
            <p className="dashboard-date">
              {eyebrow || 'LEDGERX FINANCIAL INTELLIGENCE'} · {month}
            </p>
            <h1>
              {title}{' '}
              <span className="page-title-mark">
                <Icon name={activePage || 'dashboard'} size={22} />
              </span>
            </h1>
            <p className="page-intro">
              A live view of your financial records, {firstName}.
            </p>
          </div>
        </header>
        <div className="workspace-strip">
          <div>
            <span className="workspace-dot" />{' '}
            <span>{fullName.toUpperCase()} · FINANCIAL WORKSPACE</span>
          </div>
          <strong>
            Net worth <b>{formatCurrency(netWorth, currency)}</b>
          </strong>
          <span className="workspace-saved">Saved locally</span>
        </div>
        {children}
        <footer className="ledgerx-page-footer">
          <span>LedgerX · Personal finance intelligence</span>
          <span>Figures are derived from records saved for {fullName}.</span>
        </footer>
      </main>
    </div>
  );
}

export function MetricCard({ label, value, detail, icon = 'dashboard' }) {
  return (
    <div className="summary-card">
      <div className="summary-card-top">
        <span>{label}</span>
        <span className="summary-icon">
          <Icon name={icon} size={19} />
        </span>
      </div>
      <h2>{value}</h2>
      <p className="expense-text">{detail}</p>
    </div>
  );
}

export function Panel({ eyebrow, title, action, children, style = {} }) {
  return (
    <section className="dashboard-panel" style={style}>
      <div className="panel-header" style={{ marginBottom: 16 }}>
        <div>
          {eyebrow && <span className="panel-label">{eyebrow}</span>}
          {title && <h3>{title}</h3>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function EmptyState({
  title = 'Nothing to show yet',
  detail = 'Add your financial records to see personalized insights here.',
  link = '/finances',
}) {
  return (
    <div
      style={{
        padding: '22px',
        border: '1px dashed rgba(24,35,51,.2)',
        borderRadius: 12,
        textAlign: 'center',
      }}
    >
      <strong>{title}</strong>
      <p style={{ margin: '8px 0 14px', color: '#66778a', fontSize: 13 }}>
        {detail}
      </p>
      <Link className="simulation-button" to={link}>
        Go to My Finances
      </Link>
    </div>
  );
}

export const controlStyle = {
  width: '100%',
  padding: '10px 12px',
  border: '1px solid rgba(24,35,51,.16)',
  borderRadius: 8,
  background: 'rgba(255,255,255,.75)',
  color: '#182333',
  font: 'inherit',
  fontSize: 13,
};
export const labelStyle = {
  display: 'block',
  marginBottom: 6,
  color: '#66778a',
  fontSize: 12,
  fontWeight: 600,
};
export const buttonStyle = {
  padding: '10px 15px',
  border: 0,
  borderRadius: 8,
  background: '#7454d9',
  color: '#fff',
  fontWeight: 700,
  cursor: 'pointer',
};
export const softButtonStyle = {
  padding: '9px 13px',
  border: '1px solid rgba(24,35,51,.16)',
  borderRadius: 8,
  background: 'rgba(255,255,255,.85)',
  color: '#182333',
  fontWeight: 600,
  cursor: 'pointer',
};
