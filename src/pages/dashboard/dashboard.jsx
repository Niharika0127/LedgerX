import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useFinance } from "../../context/FinanceContext.jsx";
import Sidebar from "../../components/Sidebar/Sidebar.jsx";
import { formatINR, financialHealth, phase4Calculations, goalProgressDetails, recordName, formatDate } from "../../utils/phase4Insights.jsx";
import Icon from "../../components/icons/Icon.jsx";
import Topbar from "../../components/Topbar.jsx";

const monthLabel = (date) => date.toLocaleDateString("en-IN", { month: "short" });
function TrendChart({ transactions, recurringIncome = 0, recurringExpenses = 0 }) {
  const points = useMemo(() => Array.from({ length: 6 }, (_, index) => {
    const date = new Date(); date.setDate(1); date.setMonth(date.getMonth() - (5 - index));
    const month = date.getMonth(), year = date.getFullYear();
    const rows = transactions.filter(t => { const d = new Date(t.date || t.createdAt); return d.getMonth() === month && d.getFullYear() === year; });
    const incomeRows = rows.filter(t => String(t.type).toLowerCase() === "income");
    const expenseRows = rows.filter(t => String(t.type).toLowerCase() === "expense");
    const isCurrentMonth = index === 5;
    return { label: monthLabel(date), income: incomeRows.length ? incomeRows.reduce((s,t)=>s+Number(t.amount||0),0) : (isCurrentMonth ? recurringIncome : 0), expense: expenseRows.length ? expenseRows.reduce((s,t)=>s+Number(t.amount||0),0) : (isCurrentMonth ? recurringExpenses : 0) };
  }), [transactions, recurringIncome, recurringExpenses]);
  const max = Math.max(1, ...points.flatMap(p => [p.income,p.expense]));
  const coords = (key) => points.map((p,i)=>`${40+i*116},${166-(p[key]/max)*132}`).join(" ");
  return <div className="lx-chart-wrap"><svg viewBox="0 0 640 205" role="img" aria-label="Monthly income and expense trend chart" className="lx-chart"><defs><linearGradient id="incomeFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7454d9" stopOpacity=".18"/><stop offset="1" stopColor="#7454d9" stopOpacity="0"/></linearGradient></defs>{[34,78,122,166].map((y,i)=><g key={y}><line x1="40" x2="620" y1={y} y2={y} stroke="#e8edf5"/><text x="2" y={y+4} fill="#8290a4" fontSize="11">{Math.round(max*(3-i)/3/1000)}k</text></g>)}<polygon points={`40,166 ${coords("income")} 620,166`} fill="url(#incomeFill)"/><polyline points={coords("income")} fill="none" stroke="#7454d9" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/><polyline points={coords("expense")} fill="none" stroke="#69bfd0" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>{points.map((p,i)=><g key={p.label}><circle cx={40+i*116} cy={166-(p.income/max)*132} r="4" fill="white" stroke="#7454d9" strokeWidth="2"/><circle cx={40+i*116} cy={166-(p.expense/max)*132} r="4" fill="white" stroke="#69bfd0" strokeWidth="2"/><text x={40+i*116} y="194" textAnchor="middle" fill="#59677d" fontSize="12">{p.label}</text></g>)}</svg><div className="lx-chart-legend"><span><i className="income-dot"/>Income</span><span><i className="expense-dot"/>Expenses</span></div></div>;
}
export default function Page() {
 const { authUser, financeData, calculations } = useFinance();
 const c = phase4Calculations(financeData, calculations), health = financialHealth(c);
 const recent = [...financeData.transactions].sort((a,b)=>new Date(b.date||b.createdAt||0)-new Date(a.date||a.createdAt||0)).slice(0,3);
 const goals = financeData.goals.slice(0,2);
 const fullName = authUser?.name?.trim() || financeData.profile?.name?.trim() || authUser?.email?.split("@")[0] || "User";
 const name = fullName.split(/\s+/)[0] || "User";
 const savings = Math.max(0, c.cashBalance + c.investmentValue);
 return <div className="dashboard-page lx-dashboard"><Sidebar activePage="dashboard"/><main className="dashboard-main lx-dashboard-main">
  <Topbar/>
  <div className="lx-welcome"><div><h1>Welcome back, {name}! <span></span></h1><p>Let’s build a smarter financial future together.</p></div><Link to="/finances" className="lx-connect"><Icon name="receipt"/>Manage Finances</Link></div>
  <section className="lx-metrics"><article className="lx-metric"><span className="lx-metric-icon purple"><Icon name="wallet"/></span><div><small>Total Balance</small><strong>{formatINR(c.netWorth)}</strong><em>Assets minus liabilities</em></div></article><article className="lx-metric"><span className="lx-metric-icon mint"><Icon name="arrow-down"/></span><div><small>Monthly Income</small><strong>{formatINR(c.monthlyIncome)}</strong><em>Recorded this month</em></div></article><article className="lx-metric"><span className="lx-metric-icon pink"><Icon name="arrow-up"/></span><div><small>Monthly Expenses</small><strong>{formatINR(c.monthlyExpenses)}</strong><em>Recorded this month</em></div></article><article className="lx-metric"><span className="lx-metric-icon lilac"><Icon name="piggy-bank"/></span><div><small>Savings & Investments</small><strong>{formatINR(savings)}</strong><em>Current recorded value</em></div></article></section>
  <section className="lx-middle-grid"><article className="lx-card lx-expense-card"><div className="lx-card-heading"><h2>Expense Overview</h2><span className="lx-period">Last 6 months <Icon name="chevron-down" size={13}/></span></div><TrendChart transactions={financeData.transactions} recurringIncome={calculations.recurringIncome ?? calculations.monthlyIncome} recurringExpenses={calculations.recurringExpenses ?? calculations.monthlyExpenses}/></article><article className="lx-card lx-health-card"><div className="lx-card-heading"><h2>Financial Health Score</h2><Icon name="trending-up"/></div><div className="lx-gauge" style={{'--score':`${health.score*3.6}deg`}}><div><strong>{health.score}</strong><span>/100</span></div></div><b className="lx-health-label">{health.label}!</b><p>Based on your recorded income, savings, cash and liabilities.</p><Link to="/risk">View health insights →</Link></article></section>
  <section className="lx-bottom-grid"><article className="lx-card lx-goals-card"><div className="lx-card-heading"><h2>Your Goals</h2><Link to="/goals">View All →</Link></div>{goals.length?goals.map(g=>{const p=goalProgressDetails(g);return <div className="lx-goal-row" key={g.id}><span className="lx-goal-icon"><Icon name="target"/></span><div className="lx-goal-info"><div><strong>{recordName(g)}</strong><b>{p.percent.toFixed(0)}%</b></div><div className="lx-goal-track"><i style={{width:`${p.percent}%`}}/></div><small>{formatINR(p.saved)} / {formatINR(p.target)}</small></div></div>;}):<div className="lx-empty">No goals yet. <Link to="/goals">Create your first goal →</Link></div>}</article>
  <article className="lx-card lx-transactions-card"><div className="lx-card-heading"><h2>Recent Transactions</h2><Link to="/finances">View All →</Link></div>{recent.length?recent.map(t=><div className="lx-transaction" key={t.id}><span className="lx-tx-icon"><Icon name={t.type==='income'?'briefcase': 'receipt'}/></span><div><strong>{recordName(t)}</strong><small>{t.category||t.type||'Transaction'}</small></div><div className="lx-tx-amount"><b className={t.type==='income'?'positive':''}>{t.type==='income'?'+':'−'}{formatINR(t.amount)}</b><small>{formatDate(t.date||t.createdAt)}</small></div></div>):<div className="lx-empty">Your transactions will appear here. <Link to="/finances">Add a transaction →</Link></div>}</article>
  <article className="lx-card lx-advisor-card"><div className="lx-advisor-spark"></div><h2>AI Advisor</h2><p>{c.monthlyIncome>0?`Consider setting aside ${formatINR(Math.max(0,c.monthlySurplus*.2))} from your monthly surplus to strengthen your savings.`:"Start by adding your income and expenses. Your AI Advisor can then create more relevant financial suggestions."}</p><Link to="/advisor">View Suggestions <span>→</span></Link><div className="lx-bot-art" aria-hidden="true"><Icon name="advisor" size={38}/></div></article></section>
 </main></div>;
}
