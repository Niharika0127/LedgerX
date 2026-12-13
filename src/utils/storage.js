// Scoped finance-data persistence backed by localStorage.
// Strictly isolates data per logged-in user and safely migrates onboarding snapshots.

const FINANCE_PREFIX = 'ledgerXFinance:';
const CURRENT_USER_KEY = 'ledgerXUser';
const SESSION_KEY = 'ledgerXLoggedIn';
const PROFILE_KEY = 'ledgerXFinancialProfile';
const ONBOARDING_KEY = 'ledgerXOnboardingData';

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function getCurrentUserRecord() {
  if (localStorage.getItem(SESSION_KEY) !== 'true') return null;
  return readJson(CURRENT_USER_KEY, null);
}

/** Return the current logged-in user's id (or email as fallback). */
export function getCurrentUserId() {
  const user = getCurrentUserRecord();
  return user?.id || user?.email || null;
}

function isFinanceDataEmpty(data) {
  if (!data || typeof data !== 'object') return true;
  const collections = [
    'income',
    'expenses',
    'assets',
    'investments',
    'liabilities',
    'loans',
    'goals',
    'transactions',
  ];
  const hasRecords = collections.some(
    (key) => Array.isArray(data[key]) && data[key].length > 0
  );
  const hasCash = Number(data.cashBalance) !== 0;
  return !hasRecords && !hasCash && !data.onboardingSnapshot;
}

/**
 * Convert the onboarding profile into the structured finance-data format.
 */
export function seedFromOnboardingProfile(profile, defaultFactory, authUser = null) {
  const base =
    typeof defaultFactory === 'function'
      ? defaultFactory()
      : { ...(defaultFactory || {}) };

  const monthlyIncome = Number(profile.monthlyIncome) || 0;
  const incomeFrequency = profile.incomeFrequency || 'monthly';
  if (monthlyIncome > 0) {
    base.income = [
      {
        id: 'onboarding-income',
        name: 'Monthly Income',
        amount: monthlyIncome,
        frequency: incomeFrequency,
        source: 'onboarding',
      },
    ];
  }

  const living = Number(profile.livingExpenses) || 0;
  const other = Number(profile.otherExpenses) || 0;
  base.expenses = [];
  if (living > 0) {
    base.expenses.push({
      id: 'onboarding-living',
      name: 'Living Expenses',
      category: 'Living Expenses',
      amount: living,
      frequency: 'monthly',
      source: 'onboarding',
    });
  }
  if (other > 0) {
    base.expenses.push({
      id: 'onboarding-other',
      name: 'Other Expenses',
      category: 'Other Expenses',
      amount: other,
      frequency: 'monthly',
      source: 'onboarding',
    });
  }

  base.cashBalance = Number(profile.savings) || 0;

  const inv = Number(profile.investments) || 0;
  if (inv > 0) {
    base.investments = [
      {
        id: 'onboarding-inv',
        name: 'Initial Investments',
        type: 'Mixed',
        amount: inv,
        currentValue: inv,
        account: 'Personal',
        source: 'onboarding',
      },
    ];
  }

  const loanBalance =
    Number(profile.outstandingLoans) || Number(profile.loans) || 0;
  const emi = Number(profile.monthlyEMI) || Number(profile.emi) || 0;
  if (loanBalance > 0 || emi > 0) {
    base.loans = [
      {
        id: 'onboarding-loan',
        name: 'Outstanding Loan',
        balance: loanBalance,
        originalBalance: loanBalance,
        monthlyEmi: emi,
        interestRate: null,
        source: 'onboarding',
      },
    ];
  }

  const selectedGoals = Array.isArray(profile.financialGoals)
    ? profile.financialGoals
    : [];

  base.profile = {
    ...(base.profile || {}),
    name: authUser?.name || profile.name || base.profile?.name || '',
    email: authUser?.email || profile.email || base.profile?.email || '',
    phone: authUser?.phone || profile.phone || base.profile?.phone || '',
    age: Number(profile.age) || null,
    occupation: profile.occupation || '',
    currency: authUser?.currency || profile.currency || base.profile?.currency || 'INR',
  };

  base.currency = base.profile.currency || 'INR';

  base.onboardingSnapshot = {
    completedAt: profile.completedAt || new Date().toISOString(),
    age: Number(profile.age) || null,
    occupation: profile.occupation || '',
    monthlyIncome,
    incomeFrequency,
    livingExpenses: living,
    otherExpenses: other,
    monthlyExpenses: living + other,
    savings: Number(profile.savings) || 0,
    investments: inv,
    outstandingLoans: loanBalance,
    monthlyEMI: emi,
    financialGoals: selectedGoals,
  };

  return base;
}

/** Read the finance blob for a given userId, with safe migration and strict user isolation. */
export function readUserFinance(userId, defaultFactory) {
  if (!userId) {
    return typeof defaultFactory === 'function' ? defaultFactory() : defaultFactory;
  }

  const authUser = getCurrentUserRecord();
  const data = readJson(FINANCE_PREFIX + userId, null);
  const email = authUser?.email?.toLowerCase() || null;

  const scopedProfile = email ? readJson(`${PROFILE_KEY}:${email}`, null) : null;
  const scopedOnboarding = email ? readJson(`${ONBOARDING_KEY}:${email}`, null) : null;

  // Only read unscoped legacy keys if they belong to this user
  const legacyOnboarding = readJson(ONBOARDING_KEY, null);
  const safeLegacyOnboarding =
    legacyOnboarding &&
    email &&
    legacyOnboarding.email?.toLowerCase() === email
      ? legacyOnboarding
      : null;

  const onboarding = scopedOnboarding || safeLegacyOnboarding;
  const profile = onboarding
    ? { ...(scopedProfile || {}), ...onboarding, onboardingComplete: true }
    : scopedProfile;

  if (data !== null && !isFinanceDataEmpty(data)) {
    const mergedProfile = {
      ...(data.profile || {}),
      name: authUser?.name || data.profile?.name || profile?.name || '',
      email: authUser?.email || data.profile?.email || profile?.email || '',
      phone: authUser?.phone ?? data.profile?.phone ?? '',
      currency: data.profile?.currency || authUser?.currency || data.currency || 'INR',
    };

    if (!profile || !profile.onboardingComplete) {
      return { ...data, profile: mergedProfile, currency: mergedProfile.currency };
    }

    // If user already completed onboarding and migrated once, don't re-inject deleted onboarding rows!
    if (data.onboardingSnapshot) {
      return { ...data, profile: mergedProfile, currency: mergedProfile.currency };
    }

    const seeded = seedFromOnboardingProfile(profile, defaultFactory, authUser);
    const merged = { ...seeded, ...data };
    for (const key of [
      'income',
      'expenses',
      'assets',
      'investments',
      'liabilities',
      'loans',
      'goals',
      'transactions',
    ]) {
      const existing = Array.isArray(data[key]) ? data[key] : [];
      const seededRows = Array.isArray(seeded[key]) ? seeded[key] : [];
      const ids = new Set(existing.map((row) => row?.id));
      merged[key] = [...existing, ...seededRows.filter((row) => !ids.has(row.id))];
    }
    merged.profile = mergedProfile;
    merged.currency = mergedProfile.currency;
    merged.onboardingSnapshot = seeded.onboardingSnapshot;
    writeUserFinance(userId, merged);
    return merged;
  }

  if (profile && profile.onboardingComplete) {
    const seeded = seedFromOnboardingProfile(profile, defaultFactory, authUser);
    writeUserFinance(userId, seeded);
    return seeded;
  }

  const base =
    data !== null
      ? data
      : typeof defaultFactory === 'function'
        ? defaultFactory()
        : defaultFactory;
  if (authUser) {
    base.profile = {
      ...(base.profile || {}),
      name: authUser.name || base.profile?.name || '',
      email: authUser.email || base.profile?.email || '',
      phone: authUser.phone || base.profile?.phone || '',
      currency: authUser.currency || base.profile?.currency || 'INR',
    };
    base.currency = base.profile.currency;
  }
  return base;
}

/** Write the finance blob for a given userId. Returns true on success. */
export function writeUserFinance(userId, data) {
  if (!userId) return false;
  try {
    localStorage.setItem(FINANCE_PREFIX + userId, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
