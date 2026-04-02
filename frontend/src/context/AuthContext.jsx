import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getMeApi, googleLoginApi, loginApi, registerApi } from '../api/auth';
import {
  findSavedAccount,
  getAccountId,
  getActiveToken,
  getSavedAccounts,
  removeSavedAccount,
  saveAccountSession,
  setActiveToken,
} from '../utils/authSessions';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savedAccounts, setSavedAccounts] = useState(() => getSavedAccounts());

  const syncSavedAccounts = useCallback((accounts) => {
    setSavedAccounts(Array.isArray(accounts) ? accounts : getSavedAccounts());
  }, []);

  const applySession = useCallback((nextUser, token) => {
    setActiveToken(token);
    setUser(nextUser);
    syncSavedAccounts(saveAccountSession(nextUser, token));
    return nextUser;
  }, [syncSavedAccounts]);

  useEffect(() => {
    const token = getActiveToken();
    if (!token) {
      syncSavedAccounts();
      setLoading(false);
      return;
    }

    getMeApi()
      .then(({ data }) => applySession(data.user, token))
      .catch(() => setActiveToken(null))
      .finally(() => setLoading(false));
  }, [applySession, syncSavedAccounts]);

  const login = useCallback(async (email, password) => {
    const { data } = await loginApi({ email, password });
    return applySession(data.user, data.token);
  }, [applySession]);

  const register = useCallback(async (name, email, password) => {
    const { data } = await registerApi({ name, email, password });
    return applySession(data.user, data.token);
  }, [applySession]);

  const loginWithGoogle = useCallback(async (credential) => {
    const { data } = await googleLoginApi(credential);
    return applySession(data.user, data.token);
  }, [applySession]);

  const logout = useCallback(() => {
    if (window.google?.accounts?.id) {
      window.google.accounts.id.disableAutoSelect();
    }

    setActiveToken(null);
    setUser(null);
    syncSavedAccounts();
  }, [syncSavedAccounts]);

  const switchAccount = useCallback(async (accountId) => {
    const target = findSavedAccount(accountId);
    if (!target) {
      throw new Error('Akkaunt topilmadi');
    }

    const previousToken = getActiveToken();
    const previousUser = user;

    setActiveToken(target.token);

    try {
      const { data } = await getMeApi();
      return applySession(data.user, target.token);
    } catch {
      syncSavedAccounts(removeSavedAccount(accountId));

      if (previousToken && previousUser && getAccountId(previousUser) !== target.id) {
        setActiveToken(previousToken);
        setUser(previousUser);
      } else {
        setActiveToken(null);
        setUser(null);
      }

      throw new Error('Saqlangan sessiya eskirgan. Qayta parol bilan kiring.');
    }
  }, [applySession, syncSavedAccounts, user]);

  const forgetSavedAccount = useCallback((accountId) => {
    syncSavedAccounts(removeSavedAccount(accountId));

    if (getAccountId(user) === accountId) {
      setActiveToken(null);
      setUser(null);
    }
  }, [syncSavedAccounts, user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        savedAccounts,
        login,
        register,
        loginWithGoogle,
        logout,
        switchAccount,
        forgetSavedAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
