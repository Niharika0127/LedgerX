import React, { useMemo, useState } from 'react';
import { useFinance } from '../../context/FinanceContext.jsx';
import { RefShell, Card, money } from '../../components/ReferenceShell.jsx';
import { projectNetWorth } from '../../utils/phase4Insights.jsx';

export default function Simulation() {
  const { calculations, updateSimulationSettings } = useFinance();
  const [monthly, setMonthly] = useState(500);
  const [rate, setRate] = useState(8);
  const [years, setYears] = useState(20);
  const baseline = Number(calculations.netWorth || 0);
  const surplus = Number(calculations.monthlySurplus || 0);
  const baseProjection = projectNetWorth(baseline, surplus, rate, years);
  const scenarioProjection = projectNetWorth(baseline, surplus + monthly, rate, years);
  const delta = scenarioProjection.nominal - baseProjection.nominal;
  const points = useMemo(() => Array.from({ length: 5 }, (_, index) => {
    const year = Math.round(years * index / 4);
    return {
      year,
      plan: year === 0 ? baseline : projectNetWorth(baseline, surplus + monthly, rate, year).nominal,
      current: year === 0 ? baseline : projectNetWorth(baseline, surplus, rate, year).nominal,
    };
  }), [baseline, surplus, monthly, rate, years]);
  const values = points.flatMap(point => [point.plan, point.current]);
  const low = Math.min(0, ...values);
  const high = Math.max(1, ...values);
  const yCoord = value => 180 - ((value - low) / (high - low || 1)) * 150;
  const xCoord = index => 35 + index * 103;
  const line = key => points.map((point, index) => `${xCoord(index)},${yCoord(point[key])}`).join(' ');
  const run = () => updateSimulationSettings({
    projectionYears: years,
    expectedAnnualReturnPercent: rate,
    lastScenario: { monthlySavings: monthly, years, rate },
  });

  return <RefShell active="simulation" title="Simulation Lab" subtitle="Explore what-if scenarios for your financial future.">
    <div className="ref-loan-grid">
      <Card title="Scenario Builder">
        <div className="simulation-controls">
          <label>Additional monthly savings <b>{money(monthly)}</b><input className="ref-slider" type="range" min="0" max="50000" step="500" value={monthly} onChange={event => setMonthly(Number(event.target.value))} /></label>
          <label>Annual investment return <b>{rate}%</b><input className="ref-slider" type="range" min="0" max="20" step="0.5" value={rate} onChange={event => setRate(Number(event.target.value))} /></label>
          <label>Time horizon <b>{years} years</b><input className="ref-slider" type="range" min="1" max="40" value={years} onChange={event => setYears(Number(event.target.value))} /></label>
          <button className="ref-primary" type="button" onClick={run}>Save scenario assumptions</button>
        </div>
      </Card>
      <Card title="Projected Outcome">
        <div className="ref-projection">{money(scenarioProjection.nominal)}</div>
        <p className="ref-positive simulation-outcome-detail">Estimated net worth after {years} years</p>
        <svg className="ref-chart" viewBox="0 0 480 230" role="img" aria-label="Projected net worth comparing additional savings plan with current plan">
          <g stroke="#edf0f6">{[30, 80, 130, 180].map(y => <line key={y} x1="35" x2="460" y1={y} y2={y} />)}</g>
          <polyline points={line('plan')} fill="none" stroke="#7153d5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><title>Plan with additional monthly savings</title></polyline>
          <polyline points={line('current')} fill="none" stroke="#5bbfd0" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><title>Current recorded plan</title></polyline>
          {points.map((point, index) => <g key={`${point.year}-${index}`}><circle cx={xCoord(index)} cy={yCoord(point.plan)} r="3.5" fill="#7153d5" /><circle cx={xCoord(index)} cy={yCoord(point.current)} r="3.5" fill="#5bbfd0" /><text x={xCoord(index)} y="210" textAnchor="middle" fontSize="10" fill="#74819a">{point.year === 0 ? 'Now' : `${point.year}y`}</text></g>)}
        </svg>
        <div className="ref-legend"><span><i style={{ background: '#7153d5' }} />Your Plan</span><span><i style={{ background: '#5bbfd0' }} />Current Plan</span></div>
      </Card>
    </div>
    <Card title="Key Insight"><div className="ref-insight">Adding {money(monthly)} to your monthly savings changes the estimated outcome by {money(delta)} over {years} years, using an assumed annual return of {rate}%.</div><p className="ref-muted" style={{ marginTop: 9 }}>Illustrative estimate only. Both the result and graph update with the sliders. Taxes, fees, inflation and market volatility are not fully modelled; returns are not guaranteed.</p></Card>
  </RefShell>;
}
