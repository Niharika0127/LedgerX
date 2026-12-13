import React, { useMemo, useState } from 'react';
import { useFinance } from '../../context/FinanceContext.jsx';
import { RefShell, Card, Metric, money } from '../../components/ReferenceShell.jsx';
import { financialHealth } from '../../utils/phase4Insights.jsx';
import Icon from '../../components/icons/Icon.jsx';

const today = () => new Date().toISOString().slice(0, 10);
const amountOf = value => Number.isFinite(Number(value)) ? Number(value) : 0;
const monthRows = (rows, date) => rows.filter(row => {
  const raw = row.date || row.createdAt;
  if (!raw) return false;
  const d = new Date(raw);
  return !Number.isNaN(d.getTime()) && d.getMonth() === date.getMonth() && d.getFullYear() === date.getFullYear();
});

function buildTrend(transactions, recurringIncome, recurringExpenses) {
  const now = new Date();
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    const rows = monthRows(transactions, date);
    const incomeRows = rows.filter(row => row.type === 'income');
    const expenseRows = rows.filter(row => row.type === 'expense');
    const current = index === 5;
    return {
      label: date.toLocaleDateString('en-IN', { month: 'short' }),
      income: incomeRows.length ? incomeRows.reduce((sum, row) => sum + amountOf(row.amount), 0) : current ? recurringIncome : 0,
      expense: expenseRows.length ? expenseRows.reduce((sum, row) => sum + amountOf(row.amount), 0) : current ? recurringExpenses : 0,
      isEstimate: current && (!incomeRows.length || !expenseRows.length),
    };
  });
}

export default function Finances() {
  const { financeData, calculations, addRecord, deleteRecord, updateFinanceData } = useFinance();
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ name: '', amount: '', type: 'expense', category: 'Food', date: today() });
  const transactions = financeData.transactions || [];
  const snapshot = financeData.onboardingSnapshot || {};
  const incomeSources = financeData.income || [];
  const expenseSources = financeData.expenses || [];
  const monthlyIncome = amountOf(calculations.monthlyIncome);
  const monthlyExpenses = amountOf(calculations.monthlyExpenses);
  const cash = amountOf(financeData.cashBalance);
  const health = financialHealth(calculations).score;
  const trend = useMemo(() => buildTrend(transactions, amountOf(calculations.recurringIncome), amountOf(calculations.recurringExpenses)), [transactions, calculations.recurringIncome, calculations.recurringExpenses]);
  const maxTrend = Math.max(1, ...trend.flatMap(point => [point.income, point.expense]));
  const xAt = index => 42 + index * 103;
  const yAt = value => 174 - (value / maxTrend) * 136;
  const line = key => trend.map((point, index) => `${xAt(index)},${yAt(point[key])}`).join(' ');
  const currentMonthTransactions = monthRows(transactions, new Date());
  const categories = useMemo(() => {
    const rows = currentMonthTransactions.filter(row => row.type === 'expense');
    if (rows.length) {
      const totals = new Map();
      rows.forEach(row => {
        const label = row.category || 'Others';
        totals.set(label, (totals.get(label) || 0) + amountOf(row.amount));
      });
      return [...totals.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
    }
    return [
      ...(amountOf(snapshot.livingExpenses) ? [{ label: 'Living Expenses', value: amountOf(snapshot.livingExpenses) }] : []),
      ...(amountOf(snapshot.otherExpenses) ? [{ label: 'Other Expenses', value: amountOf(snapshot.otherExpenses) }] : []),
    ];
  }, [transactions, snapshot.livingExpenses, snapshot.otherExpenses]);
  const categoryTotal = categories.reduce((sum, item) => sum + item.value, 0);
  const palette = ['#7454D9', '#59BFD0', '#E8BD59', '#9A8AE5', '#D8E0EF', '#7FB69B'];
  let cursor = 0;
  const donutStops = categories.map((item, index) => {
    const start = cursor;
    cursor += categoryTotal ? item.value / categoryTotal * 100 : 0;
    return `${palette[index % palette.length]} ${start}% ${cursor}%`;
  });
  const recent = [...transactions].sort((a, b) => new Date(b.date || b.createdAt || 0) - new Date(a.date || a.createdAt || 0)).slice(0, 8);
  const saveTransaction = event => {
    event.preventDefault();
    const amount = Number(form.amount);
    if (!form.name.trim() || !Number.isFinite(amount) || amount <= 0 || !form.date) return;
    addRecord('transactions', { ...form, name: form.name.trim(), amount });
    updateFinanceData(current => ({ ...current, cashBalance: amountOf(current.cashBalance) + (form.type === 'income' ? amount : -amount) }));
    setForm({ name: '', amount: '', type: 'expense', category: 'Food', date: today() });
    setShow(false);
  };
  const removeTransaction = transaction => {
    deleteRecord('transactions', transaction.id);
    updateFinanceData(current => ({ ...current, cashBalance: amountOf(current.cashBalance) + (transaction.type === 'income' ? -1 : 1) * amountOf(transaction.amount) }));
  };

  return <RefShell active="finances" title="My Finances" subtitle="Your account setup, monthly plan and recorded transactions in one place." action={<button className="ref-primary" onClick={() => setShow(value => !value)}>{show ? 'Close' : 'Add Transaction'}</button>}>
    <section className="ref-metrics">
      <Metric label="Cash Balance" value={money(cash)} icon="wallet" tone="cyan" />
      <Metric label="Monthly Income" value={money(monthlyIncome)} icon="trending-up" tone="purple" detail={currentMonthTransactions.some(row => row.type === 'income') ? 'Recorded this month' : 'From account setup'} />
      <Metric label="Monthly Expenses" value={money(monthlyExpenses)} icon="trending-down" tone="blue" detail={currentMonthTransactions.some(row => row.type === 'expense') ? 'Recorded this month' : 'From account setup'} />
      <Metric label="Financial Health" value={`${health}/100`} icon="heart" tone="mint" />
    </section>

    <Card title="Your account setup" extra={<span className="ref-muted">Information entered during onboarding</span>}>
      <div className="finance-snapshot-grid">
        <div><small>Occupation</small><strong>{financeData.profile?.occupation || snapshot.occupation || 'Not provided'}</strong></div>
        <div><small>Age</small><strong>{snapshot.age ?? financeData.profile?.age ?? 'Not provided'}</strong></div>
        <div><small>Monthly income</small><strong>{money(snapshot.monthlyIncome ?? calculations.recurringIncome ?? incomeSources.reduce((sum, item) => sum + amountOf(item.amount), 0))}</strong></div>
        <div><small>Living expenses</small><strong>{money(snapshot.livingExpenses ?? expenseSources.find(item => item.id === 'onboarding-living')?.amount ?? 0)}</strong></div>
        <div><small>Other expenses</small><strong>{money(snapshot.otherExpenses ?? expenseSources.find(item => item.id === 'onboarding-other')?.amount ?? 0)}</strong></div>
        <div><small>Savings entered</small><strong>{money(snapshot.savings ?? cash)}</strong></div>
        <div><small>Investments entered</small><strong>{money(snapshot.investments ?? calculations.investmentValue)}</strong></div>
        <div><small>Outstanding loans</small><strong>{money(snapshot.outstandingLoans ?? calculations.totalLiabilities)}</strong></div>
        <div><small>Monthly EMI</small><strong>{money(snapshot.monthlyEMI ?? calculations.monthlyLoanPayments)}</strong></div>
      </div>
      {Array.isArray(snapshot.financialGoals) && snapshot.financialGoals.length > 0 && <div className="finance-snapshot-goals"><small>Goals selected during setup</small><div>{snapshot.financialGoals.map(goal => <span key={goal}>{goal}</span>)}</div></div>}
      <p className="finance-snapshot-note">These are your starting estimates. Add transactions below to track actual activity; connecting a bank is optional.</p>
    </Card>

    {show && <Card title="Add a transaction"><form className="ref-form" onSubmit={saveTransaction}>
      <label>Description<input required value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} placeholder="e.g. Monthly salary" /></label>
      <label>Amount (INR)<input required min="0.01" step="0.01" type="number" value={form.amount} onChange={event => setForm({ ...form, amount: event.target.value })} /></label>
      <label>Type<select value={form.type} onChange={event => setForm({ ...form, type: event.target.value })}><option value="expense">Expense</option><option value="income">Income</option></select></label>
      <label>Category<select value={form.category} onChange={event => setForm({ ...form, category: event.target.value })}>{['Housing', 'Food', 'Transport', 'Entertainment', 'Shopping', 'Salary', 'Others'].map(value => <option key={value}>{value}</option>)}</select></label>
      <label>Date<input required type="date" value={form.date} onChange={event => setForm({ ...form, date: event.target.value })} /></label>
      <button className="ref-primary" type="submit">Save transaction</button>
    </form></Card>}

    <section className="ref-grid-2">
      <Card title="Income vs Expenses" extra={<span className="ref-muted">Last 6 months · onboarding baseline shown for current month when no transactions exist</span>}>
        <svg className="ref-chart" viewBox="0 0 600 220" role="img" aria-label="Income and expenses for the last six months">
          <g stroke="#edf0f6">{[35,80,125,170].map(y => <line key={y} x1="35" x2="565" y1={y} y2={y} />)}</g>
          <polyline points={line('income')} fill="none" stroke="#7454D9" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points={line('expense')} fill="none" stroke="#59BFD0" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          {trend.map((point, index) => <g key={`${point.label}-${index}`}><circle cx={xAt(index)} cy={yAt(point.income)} r="3.5" fill="#fff" stroke="#7454D9" strokeWidth="2" /><circle cx={xAt(index)} cy={yAt(point.expense)} r="3.5" fill="#fff" stroke="#59BFD0" strokeWidth="2" /><text x={xAt(index)} y="205" textAnchor="middle" fontSize="11" fill="#74819a">{point.label}</text></g>)}
        </svg>
        <div className="ref-legend"><span><i style={{ background: '#7454D9' }} />Income</span><span><i style={{ background: '#59BFD0' }} />Expenses</span></div>
      </Card>
      <Card title="Spending by Category" extra={<span className="ref-muted">Current month</span>}>
        {categoryTotal > 0 ? <div className="finance-category-layout"><div className="ref-donut" style={{ background: `conic-gradient(${donutStops.join(',')})` }} role="img" aria-label="Spending by category" /><div className="finance-category-list">{categories.map((item, index) => <div className="ref-category" key={item.label}><span><i className="ref-dot" style={{ background: palette[index % palette.length] }} />{item.label}</span><b>{Math.round(item.value / categoryTotal * 100)}%</b></div>)}</div></div> : <div className="ref-empty">No expense data yet. Your onboarding expense estimates will appear here once entered.</div>}
        <p className="ref-muted finance-chart-caption">{currentMonthTransactions.some(row => row.type === 'expense') ? 'Based on recorded expense transactions.' : 'Based on living and other expense estimates from account setup.'}</p>
      </Card>
    </section>

    <Card title="Recent Transactions" extra={<span className="ref-muted">{transactions.length} recorded</span>}>
      {recent.length ? recent.map(transaction => <div className="ref-row" key={transaction.id}>
        <span className="ref-row-icon"><Icon name={transaction.type === 'income' ? 'trending-up' : 'receipt'} /></span>
        <div className="ref-row-main"><strong>{transaction.name || transaction.description || transaction.category || 'Transaction'}</strong><small>{transaction.category || transaction.type}</small></div>
        <span className={`ref-row-value ${transaction.type === 'income' ? 'ref-positive' : 'ref-negative'}`}>{transaction.type === 'income' ? '+' : '−'}{money(transaction.amount)}</span>
        <span className="ref-muted">{transaction.date || '—'}</span>
        <button className="ref-icon-button" type="button" onClick={() => removeTransaction(transaction)}>Delete</button>
      </div>) : <div className="ref-empty">No transactions recorded yet. Your account setup information is shown above; add transactions whenever you want to track actual activity.</div>}
    </Card>
  </RefShell>;
}
