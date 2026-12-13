// Shared financial-insight helper functions used across LedgerX pages.
import { formatCurrency, formatDate } from './userIdentity.js';

export { formatDate };

export function formatINR(value, currency = 'INR') {
  return formatCurrency(value, currency, { maximumFractionDigits: 0 });
}

export function percent(value) {
  const n = Number(value) || 0;
  return n.toFixed(1) + '%';
}

export function numeric(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function recordName(item) {
  return (
    item?.name ||
    item?.title ||
    item?.source ||
    item?.category ||
    item?.description ||
    'Unnamed'
  );
}

export function phase4Calculations(financeData, baseCalc) {
  const c = { ...(baseCalc || {}) };

  c.monthlyIncome = c.monthlyIncome || 0;
  c.monthlyExpenses = c.monthlyExpenses || 0;
  c.monthlyLoanPayments = c.monthlyLoanPayments || 0;
  c.monthlySurplus =
    c.monthlySurplus ?? c.monthlyIncome - c.monthlyExpenses - c.monthlyLoanPayments;
  c.cashBalance = c.cashBalance ?? (Number(financeData?.cashBalance) || 0);
  c.investmentCost = c.investmentCost || 0;
  c.investmentValue = c.investmentValue || 0;
  c.investmentReturn = c.investmentReturn ?? c.investmentValue - c.investmentCost;
  c.investmentReturnPercent =
    c.investmentReturnPercent ??
    (c.investmentCost > 0 ? (c.investmentReturn / c.investmentCost) * 100 : 0);
  c.otherAssets = c.otherAssets || 0;
  c.totalAssets = c.totalAssets || 0;
  c.totalLiabilities = c.totalLiabilities || 0;
  c.netWorth = c.netWorth ?? c.totalAssets - c.totalLiabilities;
  c.savingsRatePercent = c.savingsRatePercent || 0;

  const monthlyOutflow = c.monthlyExpenses + c.monthlyLoanPayments;
  c.emergencyFundMonths =
    c.emergencyFundMonths ??
    (monthlyOutflow > 0 ? Math.max(0, c.cashBalance) / monthlyOutflow : 0);
  c.transactionCount =
    c.transactionCount ?? (financeData?.transactions?.length || 0);

  return c;
}

/* ── Prototype financial health heuristic (clearly labelled as illustrative) ── */
export function financialHealth(c) {
  let score = 50;

  if (c.savingsRatePercent >= 30) score += 25;
  else if (c.savingsRatePercent >= 20) score += 20;
  else if (c.savingsRatePercent >= 10) score += 12;
  else if (c.savingsRatePercent > 0) score += 5;
  else if (c.monthlySurplus < 0) score -= 15;

  if (c.emergencyFundMonths >= 6) score += 20;
  else if (c.emergencyFundMonths >= 3) score += 10;
  else if (c.emergencyFundMonths >= 1) score += 3;

  const debtRatio =
    c.totalAssets > 0
      ? c.totalLiabilities / c.totalAssets
      : c.totalLiabilities > 0
        ? 1
        : 0;
  if (debtRatio <= 0.1) score += 5;
  else if (debtRatio > 0.6) score -= 10;

  if (c.monthlyIncome === 0 && c.totalAssets === 0 && c.totalLiabilities === 0) {
    score = 0;
  } else {
    score = Math.max(0, Math.min(100, Math.round(score)));
  }

  let label;
  if (score === 0 && c.monthlyIncome === 0 && c.totalAssets === 0) label = 'No data';
  else if (score >= 80) label = 'Excellent';
  else if (score >= 65) label = 'Good';
  else if (score >= 50) label = 'Fair';
  else if (score >= 35) label = 'Needs work';
  else label = 'Critical';

  return { score, label };
}

/* ── Goal progress & realistic projection helper ── */
export function goalProgressDetails(goal, monthlySurplus = 0, totalGoals = 1) {
  const target = Math.max(1, Number(goal?.targetAmount) || Number(goal?.amount) || 1);
  const saved = Math.max(0, Number(goal?.currentAmount) || Number(goal?.savedAmount) || 0);
  const remaining = Math.max(0, target - saved);
  const pct = target > 0 ? Math.min(100, (saved / target) * 100) : 0;

  // Calculate months remaining until deadline if targetDate exists
  let monthsUntilDeadline = null;
  let requiredMonthlyForDeadline = null;
  if (goal?.targetDate) {
    const due = new Date(goal.targetDate);
    if (!Number.isNaN(due.getTime())) {
      const now = new Date();
      const monthsDiff =
        (due.getFullYear() - now.getFullYear()) * 12 +
        (due.getMonth() - now.getMonth());
      monthsUntilDeadline = Math.max(0, monthsDiff);
      if (remaining > 0) {
        requiredMonthlyForDeadline =
          monthsUntilDeadline > 0 ? remaining / monthsUntilDeadline : remaining;
      } else {
        requiredMonthlyForDeadline = 0;
      }
    }
  }

  // Realistic projected months at an equal share of current positive surplus
  const allocatedSurplus =
    monthlySurplus > 0 ? monthlySurplus / Math.max(1, totalGoals) : 0;
  let estimatedMonthsAtSurplus = null;
  if (remaining === 0) {
    estimatedMonthsAtSurplus = 0;
  } else if (allocatedSurplus > 0) {
    estimatedMonthsAtSurplus = Math.ceil(remaining / allocatedSurplus);
  }

  return {
    target,
    saved,
    remaining,
    percent: pct,
    monthsUntilDeadline,
    requiredMonthlyForDeadline,
    estimatedMonthsAtSurplus,
  };
}

/* ── Net-worth projection (compound monthly) ── */
export function projectNetWorth(
  currentNetWorth,
  monthlySurplus,
  annualReturnPercent,
  years,
  additionalMonthlyCost = 0,
  oneTimeCost = 0,
  annualInflationPercent = 0
) {
  const nw = Number(currentNetWorth) || 0;
  const surplus = Number(monthlySurplus) || 0;
  const rate = (Number(annualReturnPercent) || 0) / 100;
  const monthlyRate = rate / 12;
  const months = Math.max(1, Math.round((Number(years) || 1) * 12));
  const extraMonthly = Number(additionalMonthlyCost) || 0;
  const upfront = Number(oneTimeCost) || 0;
  const inflation = (Number(annualInflationPercent) || 0) / 100;

  let balance = nw - upfront;
  for (let m = 0; m < months; m++) {
    balance = balance * (1 + monthlyRate) + (surplus - extraMonthly);
  }
  const nominal = balance;
  const realYears = months / 12;
  const todayValue =
    inflation > 0 ? nominal / Math.pow(1 + inflation, realYears) : nominal;

  return { nominal, todayValue };
}

/* ── Advisor recommendations derived strictly from actual records ── */
export function getAdvisorRecommendations(financeData, c, currency = 'INR') {
  const recs = [];
  const fmt = (v) => formatINR(v, currency);

  if (!c.monthlyIncome && !c.monthlyExpenses && !c.totalAssets && !c.totalLiabilities) {
    recs.push({
      title: 'Add your financial baseline',
      detail:
        'Enter your monthly income, expenses, savings, investments, or loans in My Finances so recommendations reflect your real position.',
      priority: 'Start here',
    });
    return recs;
  }

  if (c.monthlySurplus < 0) {
    recs.push({
      title: 'Address negative monthly cash flow',
      detail: `Your monthly expenses and loan EMIs exceed your recorded income by ${fmt(
        Math.abs(c.monthlySurplus)
      )}. Review discretionary expenses before committing to new outflows.`,
      priority: 'High',
    });
  }

  if (c.monthlyOutflow > 0 && c.emergencyFundMonths < 3) {
    recs.push({
      title: 'Strengthen your emergency reserve',
      detail: `Your liquid cash (${fmt(c.cashBalance)}) covers ${c.emergencyFundMonths.toFixed(
        1
      )} months of regular expenses and EMIs. A standard buffer is 3–6 months (${fmt(
        c.monthlyOutflow * 3
      )}–${fmt(c.monthlyOutflow * 6)}).`,
      priority: 'High',
    });
  }

  if (c.monthlyIncome > 0 && c.savingsRatePercent >= 0 && c.savingsRatePercent < 20) {
    recs.push({
      title: 'Improve monthly savings rate',
      detail: `Your current savings rate is ${c.savingsRatePercent.toFixed(
        1
      )}% (${fmt(c.monthlySurplus)}/month). Raising it toward 20% would add ${fmt(
        Math.max(0, c.monthlyIncome * 0.2 - c.monthlySurplus)
      )} per month.`,
      priority: 'Medium',
    });
  }

  if (c.totalLiabilities > 0 && c.totalAssets > 0) {
    const ratio = c.totalLiabilities / c.totalAssets;
    if (ratio > 0.5) {
      recs.push({
        title: 'Reduce debt-to-asset ratio',
        detail: `Total liabilities (${fmt(c.totalLiabilities)}) are ${percent(
          ratio * 100
        )} of total assets (${fmt(c.totalAssets)}). Consider directing part of your surplus toward high-interest loan principal.`,
        priority: 'Medium',
      });
    }
  }

  if ((financeData?.investments || []).length > 0 && c.investmentConcentrationPercent > 60) {
    recs.push({
      title: 'Review portfolio concentration',
      detail: `One holding makes up ${c.investmentConcentrationPercent.toFixed(
        0
      )}% of your recorded portfolio value. Consider whether broader diversification aligns with your risk comfort.`,
      priority: 'Medium',
    });
  }

  if ((financeData?.goals || []).length === 0 && c.monthlyIncome > 0) {
    recs.push({
      title: 'Define savings goals',
      detail:
        'You have not added any financial goals yet. Create target amounts and deadlines in Goals to track your progress.',
      priority: 'Info',
    });
  }

  if (recs.length === 0) {
    recs.push({
      title: 'Healthy balance sheet on current records',
      detail: `Your monthly surplus is ${fmt(c.monthlySurplus)} (${c.savingsRatePercent.toFixed(
        1
      )}% savings rate) with ${c.emergencyFundMonths.toFixed(
        1
      )} months of emergency coverage.`,
      priority: 'On track',
    });
  }

  return recs;
}

/* ── CSV download helper (with UTF-8 BOM so Excel displays currency symbols cleanly) ── */
export function downloadCsv(filename, rows) {
  const csv =
    '\uFEFF' +
    rows
      .map((row) =>
        row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')
      )
      .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
