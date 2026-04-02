const ACTIVE_TOKEN_KEY = 'token';
const SAVED_ACCOUNTS_KEY = 'saved_accounts';
const MAX_SAVED_ACCOUNTS = 5;

const normalizeUser = (user) => {
  if (!user?.email || !user?.name) return null;

  return {
    _id: user._id || user.id || user.email,
    name: user.name,
    email: user.email,
  };
};

export const getAccountId = (value) => {
  if (!value) return null;
  if (value.id) return value.id;
  if (value._id) return value._id;
  if (value.user?._id) return value.user._id;
  if (value.email) return value.email;
  if (value.user?.email) return value.user.email;
  return null;
};

const normalizeAccount = (account) => {
  const user = normalizeUser(account?.user ?? account);
  const token = account?.token;
  const id = account?.id || getAccountId(user);

  if (!user || !token || !id) return null;

  return {
    id,
    user,
    token,
    lastUsedAt: typeof account?.lastUsedAt === 'number' ? account.lastUsedAt : Date.now(),
  };
};

const readSavedAccounts = () => {
  try {
    const raw = localStorage.getItem(SAVED_ACCOUNTS_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .map(normalizeAccount)
      .filter(Boolean)
      .sort((left, right) => right.lastUsedAt - left.lastUsedAt);
  } catch {
    return [];
  }
};

const writeSavedAccounts = (accounts) => {
  const normalized = accounts.map(normalizeAccount).filter(Boolean).slice(0, MAX_SAVED_ACCOUNTS);

  if (!normalized.length) {
    localStorage.removeItem(SAVED_ACCOUNTS_KEY);
    return [];
  }

  localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(normalized));
  return normalized;
};

export const getActiveToken = () => localStorage.getItem(ACTIVE_TOKEN_KEY);

export const setActiveToken = (token) => {
  if (token) {
    localStorage.setItem(ACTIVE_TOKEN_KEY, token);
    return;
  }

  localStorage.removeItem(ACTIVE_TOKEN_KEY);
};

export const getSavedAccounts = () => readSavedAccounts();

export const findSavedAccount = (accountId) =>
  readSavedAccounts().find((account) => account.id === accountId || account.user.email === accountId) || null;

export const saveAccountSession = (user, token) => {
  const normalizedUser = normalizeUser(user);
  const id = getAccountId(normalizedUser);

  if (!normalizedUser || !token || !id) {
    return readSavedAccounts();
  }

  const next = [
    {
      id,
      user: normalizedUser,
      token,
      lastUsedAt: Date.now(),
    },
    ...readSavedAccounts().filter(
      (account) => account.id !== id && account.user.email !== normalizedUser.email
    ),
  ];

  return writeSavedAccounts(next);
};

export const removeSavedAccount = (accountId) => {
  const next = readSavedAccounts().filter(
    (account) => account.id !== accountId && account.user.email !== accountId
  );

  return writeSavedAccounts(next);
};
