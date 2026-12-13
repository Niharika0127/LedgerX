// Canonical user identity, currency formatting, and date helpers for LedgerX.

const CURRENCY_LOCALE = {
  INR: 'en-IN',
  USD: 'en-US',
  EUR: 'de-DE',
  GBP: 'en-GB',
};

/**
 * Resolve the display name following the strict fallback order:
 * 1. Registered account name
 * 2. Financial profile name
 * 3. Email username
 * 4. Generic "User" fallback
 */
export function resolveUserDisplayName(authUser, profile) {
  const accountName = authUser?.name?.trim();
  if (accountName) return accountName;

  const profileName = profile?.name?.trim();
  if (profileName) return profileName;

  const email = (authUser?.email || profile?.email || '').trim();
  if (email && email.includes('@')) {
    const localPart = email.split('@')[0].trim();
    if (localPart) return localPart;
  }

  return 'User';
}

export function resolveFirstName(authUser, profile) {
  const full = resolveUserDisplayName(authUser, profile);
  return full.split(/\s+/)[0] || 'User';
}

export function getUserInitials(name) {
  const clean = String(name || '').trim();
  if (!clean) return 'U';
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function formatCurrency(value, currency = 'INR', options = {}) {
  const num = Number(value);
  const safe = Number.isFinite(num) ? num : 0;
  const code = CURRENCY_LOCALE[currency] ? currency : 'INR';
  const locale = CURRENCY_LOCALE[code] || 'en-IN';
  const maxFrac = options.maximumFractionDigits ?? 0;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: code,
    maximumFractionDigits: maxFrac,
    minimumFractionDigits: options.minimumFractionDigits ?? 0,
  }).format(safe);
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return String(dateStr);
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
