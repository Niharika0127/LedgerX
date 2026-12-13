import React, { useMemo, useState } from 'react';
import { useFinance } from '../../context/FinanceContext.jsx';
import { RefShell, Card, Metric, money } from '../../components/ReferenceShell.jsx';
import { calculateLoanSchedule, calculateEMI } from '../../utils/loanCalculations.js';
import Icon from '../../components/icons/Icon.jsx';

export default function Loans() {
  const { financeData, addRecord, deleteRecord } = useFinance();
  const loans = financeData.loans || [];
  const [form, setForm] = useState({ name: '', balance: '', monthlyEmi: '', interestRate: '' });
  const [amount, setAmount] = useState('25000');
  const [rate, setRate] = useState('7.5');
  const [years, setYears] = useState('5');
  const debt = loans.reduce((s, l) => s + Number(l.outstandingBalance ?? l.balance ?? 0), 0);
  const emi = loans.reduce((s, l) => s + Number(l.monthlyPayment ?? l.monthlyEmi ?? l.emi ?? 0), 0);
  const perLoan = useMemo(() => loans.map(loan => ({
    loan,
    ...calculateLoanSchedule(
      loan.outstandingBalance ?? loan.balance,
      loan.interestRate,
      loan.monthlyPayment ?? loan.monthlyEmi ?? loan.emi
    ),
  })), [loans]);
  const schedule = useMemo(() => {
    const maxMonths = Math.max(0, ...perLoan.map(x => x.rows.length));
    return Array.from({ length: maxMonths }, (_, i) => perLoan.reduce((sum, item) => ({
      month: i + 1,
      principal: sum.principal + (item.rows[i]?.principal || 0),
      interest: sum.interest + (item.rows[i]?.interest || 0),
      balance: sum.balance + Math.max(0, Number(item.loan.outstandingBalance ?? item.loan.balance) - item.rows.slice(0, i + 1).reduce((s, r) => s + r.principal, 0)),
    }), { month: i + 1, principal: 0, interest: 0, balance: 0 }));
  }, [perLoan]);
  const chartMax = Math.max(1, ...schedule.map(x => x.principal + x.interest));
  const chartPoints = key => schedule.map((x, i) => `${40 + i * (480 / Math.max(1, schedule.length - 1))},${170 - (x[key] / chartMax) * 130}`).join(' ');
  const calc = calculateEMI(amount, rate, years) ?? 0;
  const add = e => {
    e.preventDefault();
    if (!form.name.trim() || !Number.isFinite(Number(form.balance)) || Number(form.balance) <= 0 || !Number.isFinite(Number(form.monthlyEmi)) || Number(form.monthlyEmi) <= 0 || !Number.isFinite(Number(form.interestRate || 0)) || Number(form.interestRate || 0) < 0) return;
    addRecord('loans', { ...form, name: form.name.trim(), balance: Number(form.balance), monthlyEmi: Number(form.monthlyEmi), interestRate: Number(form.interestRate || 0) });
    setForm({ name: '', balance: '', monthlyEmi: '', interestRate: '' });
  };
  return <RefShell active="loans" title="Loans" subtitle="Understand your repayment path and plan every EMI." action={<button className="ref-primary" onClick={() => document.getElementById('new-loan')?.scrollIntoView({ behavior: 'smooth' })}>＋ New Loan</button>}>
    <section className="ref-metrics"><Metric label="Outstanding Balance" value={money(debt)} icon="landmark" tone="purple"/><Metric label="Monthly EMI" value={money(emi)} icon="calendar" tone="cyan" detail="Combined recorded payments"/><Metric label="Active Loans" value={loans.length} icon="file-text" tone="blue"/><Metric label="Weighted Interest" value={`${debt ? (loans.reduce((s,l)=>s+Number(l.outstandingBalance??l.balance??0)*Number(l.interestRate||0),0)/debt).toFixed(1) : '0.0'}%`} icon="percent" tone="mint"/></section>
    <section className="ref-loan-grid"><Card title="Projected Monthly Repayment Split" extra={<span className="ref-muted">Future estimate from entered balance, rate and EMI</span>}>
      {schedule.length ? <><svg className="ref-chart" viewBox="0 0 550 220" role="img" aria-label="Estimated monthly principal and interest repayment"><g stroke="#edf0f6">{[40,80,120,160].map(y=><line key={y} x1="40" x2="530" y1={y} y2={y}/>)}</g><polyline points={chartPoints('principal')} fill="none" stroke="#7454d9" strokeWidth="3" strokeLinejoin="round"/><polyline points={chartPoints('interest')} fill="none" stroke="#58bfd0" strokeWidth="3" strokeLinejoin="round"/>{[0, Math.floor((schedule.length-1)/2), schedule.length-1].filter((v,i,a)=>a.indexOf(v)===i).map(i=><text key={i} x={40+i*(480/Math.max(1,schedule.length-1))} y="203" textAnchor="middle" fontSize="10" fill="#74819a">Month {i+1}</text>)}</svg><div className="ref-legend"><span><i style={{background:'#7454d9'}}/>Principal paid</span><span><i style={{background:'#58bfd0'}}/>Interest paid</span></div><div className="ref-category"><span>Estimated payoff period</span><b>{perLoan.some(x => x.status === 'emi-too-low' || x.status === 'invalid-emi' || x.status === 'over-limit') ? 'One or more loans need EMI review' : `${schedule.length} months`}</b></div></> : <div className="ref-empty">Add a loan with an outstanding balance, interest rate and EMI to generate its repayment chart. The chart estimates future payments; it does not invent past repayment history.</div>}
      {perLoan.some(x => x.loan.interestRate == null) && <p className="ref-muted">At least one loan has no interest rate from onboarding. Its schedule temporarily assumes 0% interest; enter the actual rate for a meaningful estimate.</p>}
      {perLoan.some(x => x.status === 'emi-too-low' || x.status === 'invalid-emi' || x.status === 'over-limit') && <p className="ref-muted">At least one loan cannot be fully amortised with the entered EMI within the supported 100-year schedule. Verify the balance, interest rate and EMI.</p>}
      <div className="ref-category"><span>Outstanding principal</span><b>{money(debt)}</b></div><div className="ref-category"><span>Combined monthly EMI</span><b>{money(emi)}</b></div>
    </Card><Card title="EMI Calculator"><form className="ref-form" onSubmit={e=>e.preventDefault()}><label>Loan Amount (₹)<input type="number" min="1" value={amount} onChange={e=>setAmount(e.target.value)}/></label><label>Interest Rate (%)<input type="number" min="0" step="0.1" value={rate} onChange={e=>setRate(e.target.value)}/></label><label>Tenure (years)<select value={years} onChange={e=>setYears(e.target.value)}>{[1,2,3,5,7,10,15,20,25,30].map(x=><option key={x} value={x}>{x} years</option>)}</select></label><div className="ref-insight"><span className="ref-muted">Estimated monthly EMI</span><div className="ref-projection">{money(Number.isFinite(calc)?calc:0)}</div></div></form></Card></section>
    <Card title="Your Loans">{loans.length ? loans.map(l=><div className="ref-row" key={l.id}><span className="ref-row-icon"><Icon name="landmark" /></span><div className="ref-row-main"><strong>{l.name}</strong><small>{l.interestRate == null ? 'Rate not entered · estimate assumes 0%' : `${Number(l.interestRate)}% interest`} · EMI {money(l.monthlyPayment ?? l.monthlyEmi ?? l.emi ?? 0)}</small></div><b className="ref-row-value">{money(l.outstandingBalance ?? l.balance ?? 0)}</b><button className="ref-icon-button" onClick={()=>deleteRecord('loans',l.id)}>Delete</button></div>) : <div className="ref-empty">No loans recorded yet.</div>}</Card>
    <Card title="Add New Loan"><form id="new-loan" className="ref-form" onSubmit={add}><label>Loan name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Home loan"/></label><label>Outstanding balance (₹)<input type="number" min="1" required value={form.balance} onChange={e=>setForm({...form,balance:e.target.value})}/></label><label>Monthly EMI (₹)<input type="number" min="1" required value={form.monthlyEmi} onChange={e=>setForm({...form,monthlyEmi:e.target.value})}/></label><label>Interest rate (%)<input type="number" min="0" step="0.1" value={form.interestRate} onChange={e=>setForm({...form,interestRate:e.target.value})}/></label><button className="ref-primary">＋ Add Loan</button></form></Card>
  </RefShell>;
}
