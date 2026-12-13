import React, { useMemo, useState } from 'react';
import { useFinance } from '../../context/FinanceContext.jsx';
import { RefShell, Card, money } from '../../components/ReferenceShell.jsx';
import Icon from '../../components/icons/Icon.jsx';

const TYPES = ['Stocks', 'ETFs', 'Bonds', 'Mutual Funds', 'FD/Bonds', 'Crypto', 'Real Estate'];
const COLORS = ['#7254d8', '#5bbfd0', '#e8bd59', '#9a8ae5'];

export default function Investments() {
  const { financeData, addRecord, deleteRecord } = useFinance();
  const allItems = financeData.investments || [];
  const [account, setAccount] = useState('All Accounts');
  const [form, setForm] = useState({ name: '', type: 'Stocks', amount: '', currentValue: '', account: 'Personal' });
  const items = useMemo(() => account === 'All Accounts' ? allItems : allItems.filter(x => (x.account || 'Personal') === account), [allItems, account]);
  const invested = items.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const value = items.reduce((sum, item) => sum + Number(item.currentValue ?? item.amount ?? 0), 0);
  const gain = value - invested;
  const allocation = [
    { name: 'Stocks', value: items.filter(x => x.type === 'Stocks').reduce((s, x) => s + Number(x.currentValue ?? x.amount ?? 0), 0) },
    { name: 'ETFs', value: items.filter(x => x.type === 'ETFs').reduce((s, x) => s + Number(x.currentValue ?? x.amount ?? 0), 0) },
    { name: 'Bonds', value: items.filter(x => ['Bonds', 'FD/Bonds'].includes(x.type)).reduce((s, x) => s + Number(x.currentValue ?? x.amount ?? 0), 0) },
    { name: 'Others', value: items.filter(x => !['Stocks', 'ETFs', 'Bonds', 'FD/Bonds'].includes(x.type)).reduce((s, x) => s + Number(x.currentValue ?? x.amount ?? 0), 0) },
  ];
  const allocationTotal = allocation.reduce((s, x) => s + x.value, 0);
  let cursor = 0;
  const gradient = allocation.map((x, i) => {
    const start = cursor;
    cursor += allocationTotal ? x.value / allocationTotal * 100 : 0;
    return `${COLORS[i]} ${start}% ${cursor}%`;
  }).join(', ');
  const add = (event) => {
    event.preventDefault();
    if (!form.name.trim() || Number(form.amount) <= 0 || Number(form.currentValue === '' ? form.amount : form.currentValue) < 0) return;
    addRecord('investments', { ...form, name: form.name.trim(), amount: Number(form.amount), currentValue: Number(form.currentValue === '' ? form.amount : form.currentValue) });
    setForm({ name: '', type: 'Stocks', amount: '', currentValue: '', account: 'Personal' });
  };

  return (
    <RefShell active="investments" title="Investments" subtitle="Grow your wealth with smart investments." action={
      <select className="ref-input" style={{ width: 120 }} aria-label="Filter investments by account" value={account} onChange={e => setAccount(e.target.value)}>
        <option>All Accounts</option><option>Personal</option><option>Joint</option>
      </select>
    }>
      <div className="ref-invest-layout">
        <Card title="Portfolio Value">
          <div className="ref-projection">{money(value)} <small className={gain >= 0 ? 'ref-positive' : 'ref-negative'} style={{ fontSize: 10 }}>{gain >= 0 ? '↑ +' : '↓ '}{invested ? (gain / invested * 100).toFixed(1) : '0.0'}%</small></div>
          <div className="ref-invest-comparison" role="img" aria-label={`Invested ${money(invested)} compared with current recorded value ${money(value)}`} style={{display:'grid',gap:12,margin:'22px 0'}}>
            {[{label:'Invested cost',amount:invested,color:'#58bfd0'},{label:'Current recorded value',amount:value,color:'#7454d9'}].map(row=><div key={row.label}>
              <div style={{display:'flex',justifyContent:'space-between',fontSize:12,marginBottom:6}}><span>{row.label}</span><b>{money(row.amount)}</b></div>
              <div style={{height:14,borderRadius:20,background:'#edf0f6',overflow:'hidden'}}><div style={{height:'100%',width:`${Math.max(0,Math.min(100,value||invested?row.amount/Math.max(invested,value)*100:0))}%`,background:row.color,borderRadius:20,transition:'width .35s ease'}}/></div>
            </div>)}
          </div>
          <p className="ref-muted" style={{ marginTop: 7 }}>Comparison uses the invested cost and current value you entered. It is not a historical market-price series.</p>
        </Card>
        <Card title="Asset Allocation">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', gap: 12, flexWrap: 'wrap' }}>
            <div className="ref-donut" style={{ background: allocationTotal ? `conic-gradient(${gradient})` : '#edf0f6' }}/>
            <div style={{ minWidth: 105, flex: 1 }}>{allocation.map((x, i) => <div className="ref-category" key={x.name}><span><i className="ref-dot" style={{ background: COLORS[i] }}/>{x.name}</span><b>{allocationTotal ? Math.round(x.value / allocationTotal * 100) : 0}%</b></div>)}</div>
          </div>
        </Card>
      </div>
      <div className="ref-grid-equal">
        <Card title="Holdings" extra={<span className="ref-muted">{items.length} assets</span>}>
          {items.length ? items.map(item => {
            const current = Number(item.currentValue ?? item.amount ?? 0);
            const cost = Number(item.amount || 0);
            const change = cost ? (current - cost) / cost * 100 : 0;
            return <div className="ref-row" key={item.id}>
              <span className="ref-row-icon"><Icon name={item.type === 'Stocks' ? 'investments' : 'landmark'} /></span>
              <div className="ref-row-main"><strong>{item.name}</strong><small>{item.type} · {item.account || 'Personal'}</small></div>
              <span className="ref-row-value">{money(current)}</span>
              <span className={change >= 0 ? 'ref-positive' : 'ref-negative'}>{change >= 0 ? '+' : ''}{change.toFixed(1)}%</span>
              <button className="ref-icon-button" onClick={() => deleteRecord('investments', item.id)} aria-label={`Delete ${item.name}`}>Delete</button>
            </div>;
          }) : <div className="ref-empty">No holdings in this account yet. Add an investment below to build your portfolio.</div>}
        </Card>
        <Card title="Investment Insight">
          <p style={{ fontSize: 11, lineHeight: 1.7, color: '#53627d' }}>Your recorded portfolio is {gain >= 0 ? 'above' : 'below'} invested cost by <b className={gain >= 0 ? 'ref-positive' : 'ref-negative'}>{money(Math.abs(gain))}</b>.</p>
          <div className="ref-insight" style={{ marginTop: 10 }}>Review your asset mix, time horizon and risk before making investment decisions. Portfolio values are based on the amounts you enter; they are not live market quotes.</div>
        </Card>
      </div>
      <Card title="Add Investment">
        <form className="ref-form" onSubmit={add}>
          <label>Investment name<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Nifty 50 ETF"/></label>
          <label>Asset type<select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>{TYPES.map(type => <option key={type}>{type}</option>)}</select></label>
          <label>Invested amount (₹)<input type="number" min="1" required value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })}/></label>
          <label>Current value (₹)<input type="number" min="0" value={form.currentValue} onChange={e => setForm({ ...form, currentValue: e.target.value })} placeholder="Defaults to invested amount"/></label>
          <label>Account<select value={form.account} onChange={e => setForm({ ...form, account: e.target.value })}><option>Personal</option><option>Joint</option></select></label>
          <button className="ref-primary">＋ Add Investment</button>
        </form>
      </Card>
    </RefShell>
  );
}
