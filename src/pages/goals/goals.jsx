import React, { useMemo, useState } from 'react';
import { useFinance } from '../../context/FinanceContext.jsx';
import { RefShell, Card, Metric, money } from '../../components/ReferenceShell.jsx';
import Icon from '../../components/icons/Icon.jsx';

const emptyForm = { name: '', targetAmount: '', currentAmount: '', targetDate: '' };
const goalIcons = ['shield', 'home', 'plane', 'graduation-cap', 'wallet'];

function GoalJourney({ goals, overall }) {
  return (
    <div className="goal-journey-art">
      <div className="goal-journey-copy">
        <div>
          <strong>Your Goal Journey</strong>
          <span>Your milestones, one step at a time</span>
        </div>
        <b>{overall}% overall progress</b>
      </div>
      <svg className="goal-journey-landscape" viewBox="0 0 1100 260" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Illustrated mountain path representing progress towards financial goals">
        <defs>
          <linearGradient id="goalSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e9eaff"/><stop offset="1" stopColor="#d8f2f3"/></linearGradient>
          <linearGradient id="goalMountain" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#b5c9f6"/><stop offset="1" stopColor="#86cbd1"/></linearGradient>
          <linearGradient id="goalPath" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#48bfd0"/><stop offset="1" stopColor="#7656dc"/></linearGradient>
        </defs>
        <rect width="1100" height="260" fill="url(#goalSky)"/>
        <circle cx="930" cy="55" r="27" fill="#fff" opacity=".58"/>
        <path d="M0 195 155 65 275 175 405 35 580 190 735 72 900 185 1010 92 1100 160V260H0Z" fill="#c5d8f0" opacity=".78"/>
        <path d="M0 225 180 112 325 220 510 90 690 225 865 118 1040 220 1100 185V260H0Z" fill="url(#goalMountain)" opacity=".9"/>
        <path d="M0 240 165 174 290 240 455 145 610 240 770 164 930 240 1100 170V260H0Z" fill="#75bdc9" opacity=".48"/>
        <path d="M45 236 C190 198 210 242 330 207 S520 142 630 183 S810 205 900 133 S1015 100 1070 77" fill="none" stroke="url(#goalPath)" strokeWidth="5" strokeLinecap="round" strokeDasharray="10 12"/>
        {[{x:160,y:207},{x:470,y:166},{x:770,y:188},{x:1000,y:105}].map((p,i)=><g key={i}><circle cx={p.x} cy={p.y} r="13" fill="#fff"/><circle cx={p.x} cy={p.y} r="8" fill={i<Math.round(overall/25)?'#26b58f':'#795ce0'}/>{i<Math.round(overall/25)&&<path d={`M${p.x-4} ${p.y} l3 3 5 -6`} stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round"/>}</g>)}
      </svg>
      <div className="goal-journey-footnote">Every contribution moves you closer to the finish line.</div>
    </div>
  );
}

export default function Goals() {
  const { financeData, addRecord, updateRecord, deleteRecord, contributeToGoal } = useFinance();
  const goals = financeData.goals || [];
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [contributions, setContributions] = useState({});
  const [message, setMessage] = useState('');

  const totals = useMemo(() => {
    const target = goals.reduce((sum, goal) => sum + Math.max(0, Number(goal.targetAmount ?? goal.amount ?? 0)), 0);
    const saved = goals.reduce((sum, goal) => sum + Math.max(0, Number(goal.currentAmount ?? goal.savedAmount ?? 0)), 0);
    return { target, saved, remaining: Math.max(0, target - saved), progress: target ? Math.min(100, Math.round(saved / target * 100)) : 0 };
  }, [goals]);

  const resetForm = () => { setEditing(null); setForm(emptyForm); };
  const submit = (event) => {
    event.preventDefault();
    const targetAmount = Number(form.targetAmount);
    const currentAmount = Number(form.currentAmount || 0);
    if (!form.name.trim() || !Number.isFinite(targetAmount) || targetAmount <= 0 || !Number.isFinite(currentAmount) || currentAmount < 0 || currentAmount > targetAmount) {
      setMessage('Enter a goal name and valid amounts. Saved amount cannot exceed the target.');
      return;
    }
    const record = { name: form.name.trim(), targetAmount, currentAmount, targetDate: form.targetDate };
    if (editing) updateRecord('goals', editing, record); else addRecord('goals', record);
    setMessage(editing ? 'Goal updated.' : 'Goal created.');
    resetForm();
  };

  const startEdit = (goal) => {
    setEditing(goal.id);
    setForm({ name: goal.name || '', targetAmount: String(goal.targetAmount ?? goal.amount ?? ''), currentAmount: String(goal.currentAmount ?? goal.savedAmount ?? 0), targetDate: goal.targetDate || '' });
    document.getElementById('goal-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const addContribution = (goal) => {
    const amount = Number(contributions[goal.id]);
    const saved = Number(goal.currentAmount ?? goal.savedAmount ?? 0);
    const target = Number(goal.targetAmount ?? goal.amount ?? 0);
    if (!Number.isFinite(amount) || amount <= 0) { setMessage('Enter a contribution greater than zero.'); return; }
    if (amount > Math.max(0, target - saved)) { setMessage('That contribution is greater than the remaining goal amount.'); return; }
    contributeToGoal({ goalId: goal.id, amount, adjustCash: false, note: `Contribution to ${goal.name}` });
    setContributions((current) => ({ ...current, [goal.id]: '' }));
    setMessage(`Contribution of ${money(amount)} added to ${goal.name}.`);
  };

  return (
    <RefShell active="goals" title="Goals" subtitle="Set goals. Track progress. Achieve more." action={<button className="ref-primary" type="button" onClick={() => { resetForm(); document.getElementById('goal-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}>＋ Add Goal</button>}>
      <section className="ref-metrics goals-metrics">
        <Metric label="Active Goals" value={goals.length} icon="target" detail="Your current milestones" />
        <Metric label="Total Saved" value={money(totals.saved, financeData.currency)} icon="wallet" tone="purple" detail="Across all goals" />
        <Metric label="Combined Target" value={money(totals.target, financeData.currency)} icon="flag" tone="blue" detail={`${money(totals.remaining, financeData.currency)} left to reach`} />
        <Metric label="Overall Progress" value={`${totals.progress}%`} icon="trending-up" tone="mint" detail="Progress towards all targets" />
      </section>

      {message && <div className="goal-feedback" role="status"><span>{message}</span><button type="button" onClick={() => setMessage('')} aria-label="Dismiss message">×</button></div>}

      {goals.length ? (
        <section className="ref-goal-grid goals-reference-grid" aria-label="Your financial goals">
          {goals.map((goal, index) => {
            const target = Math.max(0, Number(goal.targetAmount ?? goal.amount ?? 0));
            const saved = Math.max(0, Number(goal.currentAmount ?? goal.savedAmount ?? 0));
            const percent = target ? Math.min(100, Math.round(saved / target * 100)) : 0;
            return (
              <Card key={goal.id || `${goal.name}-${index}`} className="ref-goal-card goals-reference-card">
                <div className="goal-card-topline"><span className={`ref-goal-icon goal-icon-${index % 4}`}><Icon name={goalIcons[index % goalIcons.length]} size={19} /></span><span className="goal-status">{percent >= 100 ? 'Completed' : 'In progress'}</span></div>
                <h3>{goal.name}</h3>
                <div className="ref-ring goal-progress-ring" style={{ '--pct': `${percent * 3.6}deg` }}><span>{percent}%</span></div>
                <p className="goal-card-amount">{money(saved, financeData.currency)} <span>/ {money(target, financeData.currency)}</span></p>
                <div className="goal-card-date">Due: {goal.targetDate || 'No deadline set'}</div>
                <div className="goal-contribution-control"><label htmlFor={`goal-contribution-${goal.id}`}>Add contribution</label><div><span>₹</span><input id={`goal-contribution-${goal.id}`} type="number" min="1" max={Math.max(0, target - saved)} placeholder="Amount" value={contributions[goal.id] || ''} onChange={(e) => setContributions((current) => ({ ...current, [goal.id]: e.target.value }))} disabled={percent >= 100} /><button type="button" onClick={() => addContribution(goal)} disabled={percent >= 100}>Add</button></div></div>
                <div className="goal-card-actions"><button type="button" className="ref-chip" onClick={() => startEdit(goal)}>Edit</button><button type="button" className="ref-chip goal-delete" onClick={() => { if (window.confirm(`Delete the goal “${goal.name}”?`)) deleteRecord('goals', goal.id); }}>Delete</button></div>
              </Card>
            );
          })}
        </section>
      ) : (
        <Card title="Your goals"><div className="ref-empty">No goals recorded yet. Create your first goal to start tracking your progress.</div></Card>
      )}

      <Card title="">
        {goals.length ? <GoalJourney goals={goals} overall={totals.progress} /> : <div className="goal-journey-empty"><Icon name="target" size={28}/><strong>Your journey starts here</strong><span>Create a financial goal and watch your progress take shape.</span></div>}
      </Card>

      <Card title={editing ? 'Edit goal' : 'Create a goal'} extra={editing ? <button type="button" className="ref-chip" onClick={resetForm}>Cancel edit</button> : null}>
        <form id="goal-form" className="ref-form goals-create-form" onSubmit={submit}>
          <label>Goal name<input required maxLength="60" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Emergency Fund" /></label>
          <label>Target amount (₹)<input type="number" min="1" step="0.01" required value={form.targetAmount} onChange={(e) => setForm({ ...form, targetAmount: e.target.value })} placeholder="100000" /></label>
          <label>Already saved (₹)<input type="number" min="0" step="0.01" value={form.currentAmount} onChange={(e) => setForm({ ...form, currentAmount: e.target.value })} placeholder="0" /></label>
          <label>Target date<input type="date" value={form.targetDate} onChange={(e) => setForm({ ...form, targetDate: e.target.value })} /></label>
          <button className="ref-primary" type="submit">{editing ? 'Save changes' : '＋ Add Goal'}</button>
        </form>
      </Card>
    </RefShell>
  );
}
