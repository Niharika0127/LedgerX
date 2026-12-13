import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from 'react';
import { calculateFinances, finite } from '../utils/financeCalculations.js';
import { computeLoanRepayment } from '../utils/loanCalculations.js';
import {
  readUserFinance,
  writeUserFinance,
  getCurrentUserId,
} from '../utils/storage.js';
import { getCurrentUser, updateRegisteredUser } from '../services/auth.js';

const FinanceContext = createContext(null);

export function createEmptyFinanceData() {
  return {
    schemaVersion: 2,
    currency: 'INR',
    profile: {
      name: '',
      email: '',
      phone: '',
      age: null,
      occupation: '',
      currency: 'INR',
    },
    preferences: {
      theme: 'light',
      motion: 'system',
      notifications: true,
      goalReminders: true,
      compactDashboard: false,
    },
    cashBalance: 0,
    income: [],
    expenses: [],
    assets: [],
    investments: [],
    liabilities: [],
    loans: [],
    goals: [],
    transactions: [],
    onboardingSnapshot: null,
    simulationSettings: {
      additionalMonthlySavings: 2000,
      annualReturnPercent: 8,
      expectedAnnualReturnPercent: 8,
      inflationPercent: 5,
      expectedAnnualInflationPercent: 5,
      projectionYears: 10,
      lastScenario: null,
    },
  };
}

const COLLECTIONS = [
  'income',
  'expenses',
  'assets',
  'investments',
  'liabilities',
  'loans',
  'goals',
  'transactions',
];

const makeId = () =>
  globalThis.crypto?.randomUUID?.() ||
  `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export function normalizeFinanceData(value) {
  const empty = createEmptyFinanceData();
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return empty;
  }

  const normalized = { ...empty, ...value };
  normalized.profile = {
    ...empty.profile,
    ...(value.profile && typeof value.profile === 'object' ? value.profile : {}),
  };
  normalized.preferences = {
    ...empty.preferences,
    ...(value.preferences && typeof value.preferences === 'object'
      ? value.preferences
      : {}),
  };

  for (const key of COLLECTIONS) {
    normalized[key] = Array.isArray(value[key])
      ? value[key].filter(
          (item) => item && typeof item === 'object' && !Array.isArray(item)
        )
      : [];
  }

  const cash = Number(normalized.cashBalance);
  normalized.cashBalance = Number.isFinite(cash) ? cash : 0;
  normalized.currency =
    typeof normalized.currency === 'string' && normalized.currency
      ? normalized.currency
      : normalized.profile.currency || 'INR';
  normalized.profile.currency = normalized.currency;

  const sim =
    value.simulationSettings && typeof value.simulationSettings === 'object'
      ? value.simulationSettings
      : {};
  normalized.simulationSettings = {
    ...empty.simulationSettings,
    ...sim,
    additionalMonthlySavings: Number.isFinite(Number(sim.additionalMonthlySavings))
      ? Number(sim.additionalMonthlySavings)
      : empty.simulationSettings.additionalMonthlySavings,
    annualReturnPercent: Number.isFinite(
      Number(sim.expectedAnnualReturnPercent ?? sim.annualReturnPercent)
    )
      ? Number(sim.expectedAnnualReturnPercent ?? sim.annualReturnPercent)
      : empty.simulationSettings.annualReturnPercent,
    expectedAnnualReturnPercent: Number.isFinite(
      Number(sim.expectedAnnualReturnPercent ?? sim.annualReturnPercent)
    )
      ? Number(sim.expectedAnnualReturnPercent ?? sim.annualReturnPercent)
      : empty.simulationSettings.expectedAnnualReturnPercent,
    inflationPercent: Number.isFinite(
      Number(sim.expectedAnnualInflationPercent ?? sim.inflationPercent)
    )
      ? Number(sim.expectedAnnualInflationPercent ?? sim.inflationPercent)
      : empty.simulationSettings.inflationPercent,
    expectedAnnualInflationPercent: Number.isFinite(
      Number(sim.expectedAnnualInflationPercent ?? sim.inflationPercent)
    )
      ? Number(sim.expectedAnnualInflationPercent ?? sim.inflationPercent)
      : empty.simulationSettings.expectedAnnualInflationPercent,
    projectionYears: Number.isFinite(Number(sim.projectionYears))
      ? Math.max(1, Number(sim.projectionYears))
      : empty.simulationSettings.projectionYears,
  };

  return normalized;
}

function txCashEffect(tx) {
  const amt = Math.max(0, finite(tx?.amount));
  const type = String(tx?.type || '').toLowerCase();
  if (type === 'income' || type === 'savings-deposit') return amt;
  if (type === 'expense' || type === 'loan-repayment') return -amt;
  if (type === 'goal-contribution' && tx?.adjustCash) return -amt;
  return 0;
}

export function financeReducer(state, action) {
  switch (action.type) {
    case 'LOAD_DATA':
      return normalizeFinanceData(action.payload);

    case 'UPDATE_FINANCE_DATA': {
      const next =
        typeof action.updater === 'function'
          ? action.updater(state)
          : { ...state, ...action.updater };
      return normalizeFinanceData(next);
    }

    case 'UPDATE_PROFILE': {
      const nextCurrency = action.profile.currency || state.currency;
      return normalizeFinanceData({
        ...state,
        currency: nextCurrency,
        profile: { ...state.profile, ...action.profile, currency: nextCurrency },
      });
    }

    case 'UPDATE_PREFERENCES':
      return normalizeFinanceData({
        ...state,
        preferences: { ...state.preferences, ...action.preferences },
      });

    case 'UPDATE_SIMULATION_SETTINGS':
      return normalizeFinanceData({
        ...state,
        simulationSettings: { ...state.simulationSettings, ...action.settings },
      });

    case 'ADD_RECORD': {
      if (!COLLECTIONS.includes(action.collection)) return state;
      return normalizeFinanceData({
        ...state,
        [action.collection]: [...state[action.collection], action.record],
      });
    }

    case 'UPDATE_RECORD': {
      if (!COLLECTIONS.includes(action.collection)) return state;
      return normalizeFinanceData({
        ...state,
        [action.collection]: state[action.collection].map((item) =>
          item.id === action.id ? { ...item, ...action.changes, id: action.id } : item
        ),
      });
    }

    case 'DELETE_RECORD': {
      if (!COLLECTIONS.includes(action.collection)) return state;
      return normalizeFinanceData({
        ...state,
        [action.collection]: state[action.collection].filter(
          (item) => item.id !== action.id
        ),
      });
    }

    case 'ADD_TRANSACTION': {
      const tx = action.record;
      const delta = txCashEffect(tx);
      return normalizeFinanceData({
        ...state,
        cashBalance: finite(state.cashBalance) + delta,
        transactions: [...state.transactions, tx],
      });
    }

    case 'EDIT_TRANSACTION': {
      const existing = state.transactions.find((t) => t.id === action.id);
      if (!existing) return state;
      const updated = { ...existing, ...action.changes, id: action.id };
      const delta = txCashEffect(updated) - txCashEffect(existing);
      return normalizeFinanceData({
        ...state,
        cashBalance: finite(state.cashBalance) + delta,
        transactions: state.transactions.map((t) =>
          t.id === action.id ? updated : t
        ),
      });
    }

    case 'DELETE_TRANSACTION': {
      const existing = state.transactions.find((t) => t.id === action.id);
      if (!existing) return state;
      const reverseDelta = -txCashEffect(existing);
      let nextGoals = state.goals;
      let nextLoans = state.loans;

      if (existing.type === 'goal-contribution' && existing.goalId) {
        nextGoals = state.goals.map((g) =>
          g.id === existing.goalId
            ? {
                ...g,
                currentAmount: Math.max(
                  0,
                  finite(g.currentAmount ?? g.savedAmount) - finite(existing.amount)
                ),
              }
            : g
        );
      }

      if (existing.type === 'loan-repayment' && existing.loanId) {
        nextLoans = state.loans.map((l) => {
          if (l.id !== existing.loanId) return l;
          const prevBal = finite(l.outstandingBalance ?? l.balance);
          const restored = prevBal + finite(existing.principalPaid);
          return {
            ...l,
            balance: restored,
            ...(l.outstandingBalance !== undefined ? { outstandingBalance: restored } : {}),
          };
        });
      }

      return normalizeFinanceData({
        ...state,
        cashBalance: finite(state.cashBalance) + reverseDelta,
        goals: nextGoals,
        loans: nextLoans,
        transactions: state.transactions.filter((t) => t.id !== action.id),
      });
    }

    case 'CONTRIBUTE_GOAL': {
      const { goalId, amount, date, adjustCash = false, id, note } = action.payload;
      const amt = Math.max(0, finite(amount));
      const goal = state.goals.find((g) => g.id === goalId);
      if (!goal || amt <= 0) return state;

      const updatedGoals = state.goals.map((g) =>
        g.id === goalId
          ? {
              ...g,
              currentAmount: finite(g.currentAmount ?? g.savedAmount) + amt,
            }
          : g
      );

      const txRecord = {
        id: id || makeId(),
        type: 'goal-contribution',
        goalId,
        name: note?.trim() || `Goal contribution: ${goal.name}`,
        category: 'Goal Contribution',
        amount: amt,
        date: date || new Date().toISOString().slice(0, 10),
        adjustCash: Boolean(adjustCash),
        createdAt: new Date().toISOString(),
      };

      return normalizeFinanceData({
        ...state,
        cashBalance: adjustCash ? finite(state.cashBalance) - amt : state.cashBalance,
        goals: updatedGoals,
        transactions: [...state.transactions, txRecord],
      });
    }

    case 'RECORD_LOAN_REPAYMENT': {
      const { loanId, amount, date, id, note } = action.payload;
      const loan = state.loans.find((l) => l.id === loanId);
      if (!loan) return state;
      const currentBal = Math.max(0, finite(loan.outstandingBalance ?? loan.balance));
      const split = computeLoanRepayment(currentBal, loan.interestRate ?? 0, amount);
      if (split.actualPayment <= 0) return state;

      const updatedLoans = state.loans.map((l) => {
        if (l.id !== loanId) return l;
        const original = finite(l.originalBalance) > 0 ? finite(l.originalBalance) : currentBal;
        return {
          ...l,
          originalBalance: original,
          balance: split.newBalance,
          ...(l.outstandingBalance !== undefined
            ? { outstandingBalance: split.newBalance }
            : {}),
          totalRepaid: finite(l.totalRepaid) + split.actualPayment,
          lastPaymentDate: date || new Date().toISOString().slice(0, 10),
        };
      });

      const txRecord = {
        id: id || makeId(),
        type: 'loan-repayment',
        loanId,
        name: note?.trim() || `Loan repayment: ${loan.name}`,
        category: 'Loan Repayment',
        amount: split.actualPayment,
        principalPaid: split.principalPaid,
        interestPaid: split.interestPaid,
        remainingBalance: split.newBalance,
        date: date || new Date().toISOString().slice(0, 10),
        createdAt: new Date().toISOString(),
      };

      return normalizeFinanceData({
        ...state,
        cashBalance: finite(state.cashBalance) - split.actualPayment,
        loans: updatedLoans,
        transactions: [...state.transactions, txRecord],
      });
    }

    default:
      return state;
  }
}

export function FinanceProvider({ children, userId: propUserId }) {
  const [sessionUserId, setSessionUserId] = useState(() =>
    propUserId !== undefined ? propUserId : getCurrentUserId()
  );
  const [authUser, setAuthUser] = useState(() => getCurrentUser());

  const userId = propUserId !== undefined ? propUserId : sessionUserId;

  useEffect(() => {
    const syncAuth = () => {
      if (propUserId === undefined) {
        setSessionUserId(getCurrentUserId());
      }
      setAuthUser(getCurrentUser());
    };
    window.addEventListener('ledgerx:auth-changed', syncAuth);
    window.addEventListener('storage', syncAuth);
    return () => {
      window.removeEventListener('ledgerx:auth-changed', syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, [propUserId]);

  const [financeData, dispatch] = useReducer(financeReducer, userId, (uid) =>
    uid
      ? normalizeFinanceData(readUserFinance(uid, createEmptyFinanceData))
      : createEmptyFinanceData()
  );

  const [storageStatus, setStorageStatus] = useState('ready');

  // Apply the saved appearance preference globally so every route follows the
  // same theme, including the reference pages and the dashboard/settings UI.
  useEffect(() => {
    const theme = financeData.preferences?.theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    document.body.dataset.theme = theme;
  }, [financeData.preferences?.theme]);

  useEffect(() => {
    const loaded = userId
      ? normalizeFinanceData(readUserFinance(userId, createEmptyFinanceData))
      : createEmptyFinanceData();
    dispatch({ type: 'LOAD_DATA', payload: loaded });
    setStorageStatus('ready');
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    const saved = writeUserFinance(userId, financeData);
    setStorageStatus(saved ? 'saved' : 'error');
  }, [financeData, userId]);

  const updateFinanceData = useCallback((updater) => {
    dispatch({ type: 'UPDATE_FINANCE_DATA', updater });
  }, []);

  const updateProfile = useCallback((profile) => {
    dispatch({ type: 'UPDATE_PROFILE', profile });
    if (getCurrentUser()) {
      const updated = updateRegisteredUser(profile);
      if (updated) setAuthUser(updated);
    }
  }, []);

  const updatePreferences = useCallback((preferences) => {
    dispatch({ type: 'UPDATE_PREFERENCES', preferences });
  }, []);

  const updateSimulationSettings = useCallback((settings) => {
    dispatch({ type: 'UPDATE_SIMULATION_SETTINGS', settings });
  }, []);

  const addRecord = useCallback((collection, record) => {
    if (!COLLECTIONS.includes(collection)) {
      throw new Error(`Unknown finance collection: ${collection}`);
    }
    const newRecord = {
      ...record,
      id: record?.id || makeId(),
      createdAt: record?.createdAt || new Date().toISOString(),
    };
    dispatch({ type: 'ADD_RECORD', collection, record: newRecord });
    return newRecord.id;
  }, []);

  const updateRecord = useCallback((collection, id, changes) => {
    if (!COLLECTIONS.includes(collection)) {
      throw new Error(`Unknown finance collection: ${collection}`);
    }
    dispatch({ type: 'UPDATE_RECORD', collection, id, changes });
  }, []);

  const deleteRecord = useCallback((collection, id) => {
    if (!COLLECTIONS.includes(collection)) {
      throw new Error(`Unknown finance collection: ${collection}`);
    }
    dispatch({ type: 'DELETE_RECORD', collection, id });
  }, []);

  const addTransaction = useCallback((record) => {
    const newRecord = {
      ...record,
      id: record?.id || makeId(),
      createdAt: record?.createdAt || new Date().toISOString(),
    };
    dispatch({ type: 'ADD_TRANSACTION', record: newRecord });
    return newRecord.id;
  }, []);

  const editTransaction = useCallback((id, changes) => {
    dispatch({ type: 'EDIT_TRANSACTION', id, changes });
  }, []);

  const deleteTransaction = useCallback((id) => {
    dispatch({ type: 'DELETE_TRANSACTION', id });
  }, []);

  const contributeToGoal = useCallback((payload) => {
    const id = makeId();
    dispatch({ type: 'CONTRIBUTE_GOAL', payload: { ...payload, id } });
    return id;
  }, []);

  const recordLoanRepayment = useCallback((payload) => {
    const id = makeId();
    dispatch({ type: 'RECORD_LOAN_REPAYMENT', payload: { ...payload, id } });
    return id;
  }, []);

  const calculations = useMemo(
    () => calculateFinances(financeData),
    [financeData]
  );

  const value = useMemo(
    () => ({
      userId: userId || null,
      authUser,
      financeData,
      profile: financeData.profile,
      preferences: financeData.preferences,
      incomeSources: financeData.income,
      expenseCategories: financeData.expenses,
      calculations,
      storageStatus,

      updateFinanceData,
      updateProfile,
      updatePreferences,
      updateSimulationSettings,
      setIncomeSources: (items) =>
        updateFinanceData((current) => ({ ...current, income: items })),
      setExpenseCategories: (items) =>
        updateFinanceData((current) => ({ ...current, expenses: items })),
      setInvestments: (items) =>
        updateFinanceData((current) => ({ ...current, investments: items })),
      setLiabilities: (items) =>
        updateFinanceData((current) => ({ ...current, liabilities: items })),

      addRecord,
      updateRecord,
      deleteRecord,
      addTransaction,
      editTransaction,
      deleteTransaction,
      contributeToGoal,
      recordLoanRepayment,

      setCashBalance: (amount) =>
        updateFinanceData((current) => ({
          ...current,
          cashBalance: finite(amount),
        })),

      resetFinanceData: () => updateFinanceData(createEmptyFinanceData()),
    }),
    [
      userId,
      authUser,
      financeData,
      calculations,
      storageStatus,
      updateFinanceData,
      updateProfile,
      updatePreferences,
      updateSimulationSettings,
      addRecord,
      updateRecord,
      deleteRecord,
      addTransaction,
      editTransaction,
      deleteTransaction,
      contributeToGoal,
      recordLoanRepayment,
    ]
  );

  return (
    <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
  );
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used inside <FinanceProvider>.');
  }
  return context;
}
