import assert from 'node:assert/strict';
import { calculateFinances } from '../src/utils/financeCalculations.js';
import { calculateEMI, calculateLoanSchedule } from '../src/utils/loanCalculations.js';

const now = new Date(2026, 11, 8);
const recurring = calculateFinances({
  cashBalance: 12000,
  income: [{ amount: 60000, frequency: 'monthly' }, { amount: 120000, frequency: 'annual' }],
  expenses: [{ amount: 10000, frequency: 'weekly' }],
  investments: [{ amount: 20000, currentValue: 24000 }],
  assets: [{ value: 5000 }],
  liabilities: [{ balance: 3000 }],
  loans: [{ balance: 10000, monthlyEmi: 1000 }],
}, now);
assert.equal(recurring.monthlyIncome, 70000);
assert.equal(recurring.monthlyExpenses, 10000 * 52 / 12);
assert.equal(recurring.investmentValue, 24000);
assert.equal(recurring.totalAssets, 41000);
assert.equal(recurring.totalLiabilities, 13000);
assert.equal(recurring.netWorth, 28000);
assert.equal(recurring.monthlySurplus, 70000 - (10000 * 52 / 12) - 1000);

const txDriven = calculateFinances({
  cashBalance: -500,
  income: [{ amount: 90000, frequency: 'monthly' }],
  expenses: [{ amount: 20000, frequency: 'monthly' }],
  loans: [{ balance: 0, monthlyEmi: 0 }],
  transactions: [
    { type: 'income', amount: 5000, date: '2026-12-02' },
    { type: 'expense', amount: 1200, date: '2026-12-03' },
    { type: 'expense', amount: 800, date: '2026-11-30' },
  ],
}, now);
assert.equal(txDriven.monthlyIncome, 5000);
assert.equal(txDriven.monthlyExpenses, 1200);
assert.equal(txDriven.monthlySurplus, 3800);
assert.equal(txDriven.cashBalance, -500);
assert.equal(txDriven.transactionCount, 3);


const oldTransactionsFallback = calculateFinances({
  income: [{ amount: 45000, frequency: 'monthly' }],
  expenses: [{ amount: 15000, frequency: 'monthly' }],
  transactions: [{ type: 'income', amount: 1000, date: '2026-11-30' }],
}, now);
assert.equal(oldTransactionsFallback.monthlyIncome, 45000);
assert.equal(oldTransactionsFallback.monthlyExpenses, 15000);


// A transaction for one cash-flow type replaces only that type's recurring
// baseline; the other type continues using its recurring onboarding baseline.
const incomeOnlyMonth = calculateFinances({
  income: [{ amount: 90000, frequency: 'monthly' }],
  expenses: [{ amount: 20000, frequency: 'monthly' }],
  transactions: [{ type: 'income', amount: 5000, date: '2026-12-02' }],
}, now);
assert.equal(incomeOnlyMonth.monthlyIncome, 5000);
assert.equal(incomeOnlyMonth.monthlyExpenses, 20000);

const expenseOnlyMonth = calculateFinances({
  income: [{ amount: 90000, frequency: 'monthly' }],
  expenses: [{ amount: 20000, frequency: 'monthly' }],
  transactions: [{ type: 'expense', amount: 2500, date: '2026-12-02' }],
}, now);
assert.equal(expenseOnlyMonth.monthlyIncome, 90000);
assert.equal(expenseOnlyMonth.monthlyExpenses, 2500);

// A single expense transaction must not hide recurring onboarding income.
const partialMonth = calculateFinances({
  income: [{ amount: 45000, frequency: 'monthly' }],
  expenses: [{ amount: 15000, frequency: 'monthly' }],
  transactions: [{ type: 'expense', amount: 1200, date: '2026-12-03' }],
}, now);
assert.equal(partialMonth.monthlyIncome, 45000);
assert.equal(partialMonth.monthlyExpenses, 1200);
assert.equal(partialMonth.recurringIncome, 45000);
assert.equal(partialMonth.recurringExpenses, 15000);

const negative = calculateFinances({ income: [{ amount: 10000 }], expenses: [{ amount: 12000 }] }, now);
assert.equal(negative.savingsRatePercent, -20);

const emiZeroRate = calculateEMI(120000, 0, 1);
assert.equal(emiZeroRate, 10000);
const emi = calculateEMI(100000, 12, 1);
assert.ok(Math.abs(emi - 8884.8788678) < 0.01);
const loan = calculateLoanSchedule(100000, 12, emi);
assert.equal(loan.status, 'paid');
assert.equal(loan.months, 12);
assert.ok(loan.totalInterest > 0);
assert.equal(calculateLoanSchedule(100000, 12, 500).status, 'emi-too-low');
assert.equal(calculateEMI(-1, 10, 5), null);
console.log('PASS: financial summary, transaction precedence, negative cash flow, savings rate, EMI and amortisation assertions.');
