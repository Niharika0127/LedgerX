// Single source of truth for LedgerX financial calculations.
// Recurring income/expenses establish the monthly fallback baseline.
// When at least one current-month transaction of a type exists, that type's
// recorded transactions become the month-to-date total; the other type keeps
// its recurring baseline until it has its own recorded transactions.

export function finite(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function toMonthly(amount, frequency) {
  const n = finite(amount);
  switch (String(frequency || 'monthly').toLowerCase()) {
    case 'annual':
    case 'yearly':
      return n / 12;
    case 'quarterly':
      return n / 3;
    case 'weekly':
      return (n * 52) / 12;
    case 'biweekly':
    case 'bi-weekly':
    case 'fortnightly':
      return (n * 26) / 12;
    case 'semi-monthly':
    case 'twice-monthly':
      return n * 2;
    case 'daily':
      return (n * 365.2425) / 12;
    default:
      return n;
  }
}

export function isInMonth(rawDate, year, month) {
  if (!rawDate) return false;
  const date = new Date(rawDate);
  return (
    !Number.isNaN(date.getTime()) &&
    date.getFullYear() === year &&
    date.getMonth() === month
  );
}

export function currentMonthTransactions(transactions, now = new Date()) {
  const year = now.getFullYear();
  const month = now.getMonth();
  return (Array.isArray(transactions) ? transactions : []).filter((item) =>
    isInMonth(item.date || item.createdAt, year, month)
  );
}

export function calculateFinances(data, now = new Date()) {
  if (!data || typeof data !== 'object') return emptyCalc();

  const transactions = Array.isArray(data.transactions) ? data.transactions : [];
  const monthTransactions = currentMonthTransactions(transactions, now);

  const recurringIncome = (data.income || []).reduce(
    (sum, item) => sum + Math.max(0, toMonthly(item.amount, item.frequency)),
    0
  );
  const recurringExpenses = (data.expenses || []).reduce(
    (sum, item) => sum + Math.max(0, toMonthly(item.amount, item.frequency)),
    0
  );

  const incomeRows = monthTransactions.filter(
    (x) => String(x.type).toLowerCase() === 'income'
  );
  const expenseRows = monthTransactions.filter(
    (x) => String(x.type).toLowerCase() === 'expense'
  );

  const transactionIncome = incomeRows.reduce(
    (sum, x) => sum + Math.max(0, finite(x.amount)),
    0
  );
  const transactionExpenses = expenseRows.reduce(
    (sum, x) => sum + Math.max(0, finite(x.amount)),
    0
  );

  const overridesIncome = incomeRows.length > 0;
  const overridesExpenses = expenseRows.length > 0;

  const monthlyIncome = overridesIncome
    ? transactionIncome
    : recurringIncome + transactionIncome;

  const monthlyExpenses = overridesExpenses
    ? transactionExpenses
    : recurringExpenses + transactionExpenses;

  const cashBalance = finite(data.cashBalance);

  const investments = Array.isArray(data.investments) ? data.investments : [];
  const investmentCost = investments.reduce(
    (sum, item) => sum + Math.max(0, finite(item.amount ?? item.investedAmount)),
    0
  );
  const investmentValue = investments.reduce(
    (sum, item) =>
      sum + Math.max(0, finite(item.currentValue ?? item.value ?? item.amount)),
    0
  );
  const investmentReturn = investmentValue - investmentCost;
  const investmentReturnPercent =
    investmentCost > 0 ? (investmentReturn / investmentCost) * 100 : 0;

  const otherAssets = (data.assets || []).reduce(
    (sum, item) =>
      sum + Math.max(0, finite(item.currentValue ?? item.value ?? item.amount)),
    0
  );

  const totalAssets = cashBalance + investmentValue + otherAssets;

  const liabilitiesTotal = (data.liabilities || []).reduce(
    (sum, item) =>
      sum + Math.max(0, finite(item.outstandingBalance ?? item.balance ?? item.amount)),
    0
  );

  const loans = Array.isArray(data.loans) ? data.loans : [];
  const loansTotal = loans.reduce(
    (sum, item) => sum + Math.max(0, finite(item.outstandingBalance ?? item.balance)),
    0
  );
  const monthlyLoanPayments = loans.reduce((sum, item) => {
    const bal = Math.max(0, finite(item.outstandingBalance ?? item.balance));
    if (bal <= 0) return sum;
    return sum + Math.max(0, finite(item.monthlyPayment ?? item.monthlyEmi ?? item.emi));
  }, 0);

  const totalLiabilities = liabilitiesTotal + loansTotal;
  const netWorth = totalAssets - totalLiabilities;

  const monthlySurplus = monthlyIncome - monthlyExpenses - monthlyLoanPayments;
  const savingsRatePercent =
    monthlyIncome > 0 ? (monthlySurplus / monthlyIncome) * 100 : 0;

  const monthlyOutflow = monthlyExpenses + monthlyLoanPayments;
  const emergencyFundMonths =
    monthlyOutflow > 0 ? Math.max(0, cashBalance) / monthlyOutflow : 0;

  const goals = Array.isArray(data.goals) ? data.goals : [];
  const goalsTargetTotal = goals.reduce(
    (sum, g) => sum + Math.max(0, finite(g.targetAmount ?? g.amount)),
    0
  );
  const goalsSavedTotal = goals.reduce(
    (sum, g) => sum + Math.max(0, finite(g.currentAmount ?? g.savedAmount)),
    0
  );
  const goalsProgressPercent =
    goalsTargetTotal > 0
      ? Math.min(100, (goalsSavedTotal / goalsTargetTotal) * 100)
      : 0;

  const debtToAssetRatio =
    totalAssets > 0
      ? totalLiabilities / totalAssets
      : totalLiabilities > 0
        ? 1
        : 0;

  // Portfolio concentration (max single holding share)
  const maxHoldingValue = investments.reduce(
    (max, item) =>
      Math.max(max, Math.max(0, finite(item.currentValue ?? item.value ?? item.amount))),
    0
  );
  const investmentConcentrationPercent =
    investmentValue > 0 ? (maxHoldingValue / investmentValue) * 100 : null;

  return {
    monthlyIncome,
    monthlyExpenses,
    recurringIncome,
    recurringExpenses,
    transactionIncome,
    transactionExpenses,
    monthlyLoanPayments,
    monthlyOutflow,
    monthlySurplus,
    savingsRatePercent,
    cashBalance,
    investmentCost,
    investmentValue,
    investmentReturn,
    investmentReturnPercent,
    investmentConcentrationPercent,
    otherAssets,
    totalAssets,
    totalLiabilities,
    loansTotal,
    liabilitiesTotal,
    netWorth,
    emergencyFundMonths,
    debtToAssetRatio,
    goalsTargetTotal,
    goalsSavedTotal,
    goalsProgressPercent,
    transactionCount: transactions.length,
    monthTransactionCount: monthTransactions.length,
  };
}

/**
 * Build a 6-month cash-flow series using recorded transactions for past months
 * (never fabricating history) and the resolved monthly totals for the current month.
 */
export function buildMonthlyTrend(data, calc, months = 6, now = new Date()) {
  const transactions = Array.isArray(data?.transactions) ? data.transactions : [];
  return Array.from({ length: months }, (_, index) => {
    const offset = months - 1 - index;
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const year = date.getFullYear();
    const month = date.getMonth();
    const rows = transactions.filter((t) =>
      isInMonth(t.date || t.createdAt, year, month)
    );
    const txIncome = rows
      .filter((t) => String(t.type).toLowerCase() === 'income')
      .reduce((s, t) => s + Math.max(0, finite(t.amount)), 0);
    const txExpenses = rows
      .filter((t) => String(t.type).toLowerCase() === 'expense')
      .reduce((s, t) => s + Math.max(0, finite(t.amount)), 0);

    const isCurrentMonth = offset === 0;
    return {
      label: date.toLocaleDateString('en-IN', { month: 'short' }),
      year,
      month,
      income: isCurrentMonth ? calc.monthlyIncome : txIncome,
      expense: isCurrentMonth ? calc.monthlyExpenses : txExpenses,
      isCurrentMonth,
      hasRecordedTransactions: rows.length > 0,
    };
  });
}

/**
 * Build the current-month spending category breakdown. Recorded expense
 * transactions replace the recurring expense estimate for this month; when no
 * expense transactions exist, show the recurring onboarding/category baseline.
 */
export function buildSpendingCategories(data, now = new Date()) {
  const transactions = currentMonthTransactions(data?.transactions || [], now);
  const expenseTx = transactions.filter(
    (row) => String(row.type).toLowerCase() === 'expense'
  );
  const overridesExpenses = expenseTx.length > 0;

  const totals = new Map();
  if (!overridesExpenses) {
    (data?.expenses || []).forEach((item) => {
      const val = Math.max(0, toMonthly(item.amount, item.frequency));
      if (val > 0) {
        const label = item.category || item.name || 'Recurring';
        totals.set(label, (totals.get(label) || 0) + val);
      }
    });
  }
  expenseTx.forEach((row) => {
    const val = Math.max(0, finite(row.amount));
    if (val > 0) {
      const label = row.category || 'Others';
      totals.set(label, (totals.get(label) || 0) + val);
    }
  });

  return [...totals.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
}

function emptyCalc() {
  return {
    monthlyIncome: 0,
    monthlyExpenses: 0,
    recurringIncome: 0,
    recurringExpenses: 0,
    transactionIncome: 0,
    transactionExpenses: 0,
    monthlyLoanPayments: 0,
    monthlyOutflow: 0,
    monthlySurplus: 0,
    savingsRatePercent: 0,
    cashBalance: 0,
    investmentCost: 0,
    investmentValue: 0,
    investmentReturn: 0,
    investmentReturnPercent: 0,
    investmentConcentrationPercent: null,
    otherAssets: 0,
    totalAssets: 0,
    totalLiabilities: 0,
    loansTotal: 0,
    liabilitiesTotal: 0,
    netWorth: 0,
    emergencyFundMonths: 0,
    debtToAssetRatio: 0,
    goalsTargetTotal: 0,
    goalsSavedTotal: 0,
    goalsProgressPercent: 0,
    transactionCount: 0,
    monthTransactionCount: 0,
  };
}
