/**
 * Reducing-balance loan EMI, amortisation schedule, and repayment helpers.
 */

export function calculateEMI(principalInput, annualRateInput, yearsInput) {
  const principal = Number(principalInput);
  const annualRate = Number(annualRateInput);
  const years = Number(yearsInput);
  if (
    !Number.isFinite(principal) ||
    principal <= 0 ||
    !Number.isFinite(annualRate) ||
    annualRate < 0 ||
    !Number.isFinite(years) ||
    years <= 0
  ) {
    return null;
  }
  const months = Math.round(years * 12);
  const monthlyRate = annualRate / 1200;
  if (monthlyRate === 0) return principal / months;
  return (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));
}

export function calculateLoanSchedule(
  balanceInput,
  annualRateInput,
  emiInput,
  maxMonths = 1200
) {
  let balance = Math.max(0, Number(balanceInput) || 0);
  const annualRate = Math.max(0, Number(annualRateInput) || 0);
  const monthlyRate = annualRate / 1200;
  const emi = Math.max(0, Number(emiInput) || 0);
  const rows = [];

  if (balance <= 0.005) {
    return { rows, status: 'paid', months: 0, totalInterest: 0, remainingBalance: 0 };
  }
  if (emi <= 0) {
    return { rows, status: 'invalid-emi', months: null, totalInterest: 0, remainingBalance: balance };
  }

  for (let month = 1; month <= maxMonths && balance > 0.005; month += 1) {
    const interest = balance * monthlyRate;
    if (emi <= interest && monthlyRate > 0) {
      return {
        rows,
        status: 'emi-too-low',
        months: null,
        totalInterest: rows.reduce((s, r) => s + r.interest, 0),
        remainingBalance: balance,
      };
    }
    const payment = Math.min(emi, balance + interest);
    const principal = Math.min(balance, payment - interest);
    const closingBalance = Math.max(0, balance - principal);
    rows.push({
      month,
      openingBalance: balance,
      payment,
      principal,
      interest,
      closingBalance,
    });
    balance = closingBalance;
  }

  const paidOff = balance <= 0.005;
  return {
    rows,
    status: paidOff ? 'paid' : 'over-limit',
    months: paidOff ? rows.length : null,
    totalInterest: rows.reduce((sum, row) => sum + row.interest, 0),
    remainingBalance: balance,
  };
}

/**
 * Compute principal & interest split for a single recorded loan repayment.
 */
export function computeLoanRepayment(balanceInput, annualRateInput, paymentInput) {
  const balance = Math.max(0, Number(balanceInput) || 0);
  const annualRate = Math.max(0, Number(annualRateInput) || 0);
  const requested = Math.max(0, Number(paymentInput) || 0);
  if (balance <= 0 || requested <= 0) {
    return {
      actualPayment: 0,
      principalPaid: 0,
      interestPaid: 0,
      newBalance: balance,
    };
  }
  const monthlyRate = annualRate / 1200;
  const accruedInterest = balance * monthlyRate;
  const actualPayment = Math.min(requested, balance + accruedInterest);
  const interestPaid = Math.min(actualPayment, accruedInterest);
  const principalPaid = Math.min(balance, Math.max(0, actualPayment - interestPaid));
  const rawNewBalance = Math.max(0, balance - principalPaid);
  const newBalance = rawNewBalance <= 0.005 ? 0 : Math.round(rawNewBalance * 100) / 100;

  return {
    actualPayment: Math.round(actualPayment * 100) / 100,
    principalPaid: Math.round(principalPaid * 100) / 100,
    interestPaid: Math.round(interestPaid * 100) / 100,
    newBalance,
  };
}
