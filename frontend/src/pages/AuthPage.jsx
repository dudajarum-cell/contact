import { useCallback, useState } from 'react';
import GoogleSignInButton from '../components/GoogleSignInButton';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const nameInitials = (name = '') =>
  name
    .split(' ')
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() || '')
    .join('');

export default function AuthPage() {
  const { login, register, loginWithGoogle, savedAccounts, switchAccount, forgetSavedAccount } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

  const [tab, setTab] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [quickLoginId, setQuickLoginId] = useState('');
  const [googleLoading, setGoogleLoading] = useState(false);

  const set = (key) => (event) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }));
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (tab === 'login') {
        await login(form.email, form.password);
      } else {
        if (!form.name.trim()) {
          setError('Ism kiritilishi shart');
          setLoading(false);
          return;
        }

        await register(form.name, form.email, form.password);
      }
    } catch (err) {
      setError(err.message || 'Xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (accountId) => {
    setError('');
    setQuickLoginId(accountId);

    try {
      await switchAccount(accountId);
    } catch (err) {
      setError(err.message || 'Akkauntga kirib bo\'lmadi');
    } finally {
      setQuickLoginId('');
    }
  };

  const handleForgetAccount = (accountId) => {
    setError('');
    forgetSavedAccount(accountId);
  };

  const handleGoogleLogin = useCallback(async (credential) => {
    setError('');
    setGoogleLoading(true);

    try {
      await loginWithGoogle(credential);
    } catch (err) {
      setError(err.message || 'Google orqali kirishda xatolik yuz berdi');
    } finally {
      setGoogleLoading(false);
    }
  }, [loginWithGoogle]);

  const handleGoogleError = useCallback((message) => {
    setError(message || 'Google orqali kirishda xatolik yuz berdi');
    setGoogleLoading(false);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex items-center justify-center px-4">
      <button
        onClick={toggleTheme}
        className="fixed top-4 right-4 w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
        aria-label="Rejimni o'zgartirish"
      >
        {theme === 'dark' ? (
          <svg className="w-5 h-5 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
          </svg>
        ) : (
          <svg className="w-5 h-5 text-slate-600" fill="currentColor" viewBox="0 0 20 20">
            <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
          </svg>
        )}
      </button>

      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl mb-4 shadow-lg">
            <svg className="w-9 h-9 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Contact Manager</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
            Kontaktlaringizni qulay boshqaring
          </p>
        </div>

        {savedAccounts.length > 0 && (
          <div className="card p-4 mb-4">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Saqlangan akkauntlar</h2>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  Birini tanlab darhol kirishingiz mumkin.
                </p>
              </div>
              <span className="text-xs px-2 py-1 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
                {savedAccounts.length} ta
              </span>
            </div>

            <div className="space-y-2">
              {savedAccounts.map((account) => {
                const isBusy = quickLoginId === account.id;

                return (
                  <div key={account.id} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleQuickLogin(account.id)}
                      disabled={loading || Boolean(quickLoginId)}
                      className="flex-1 flex items-center gap-3 rounded-xl border border-gray-200 px-3 py-2.5 text-left hover:bg-gray-50 disabled:opacity-60 dark:border-slate-700 dark:hover:bg-slate-700/60 transition-colors"
                    >
                      <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-200 flex items-center justify-center text-sm font-semibold">
                        {nameInitials(account.user.name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {account.user.name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-slate-400 truncate">
                          {account.user.email}
                        </p>
                      </div>
                      <span className="text-xs font-medium text-indigo-700 dark:text-indigo-300">
                        {isBusy ? 'Kirilmoqda...' : 'Kirish'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleForgetAccount(account.id)}
                      disabled={loading || Boolean(quickLoginId)}
                      className="w-10 h-10 rounded-xl border border-gray-200 text-gray-400 hover:text-red-600 hover:border-red-200 hover:bg-red-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-500 dark:hover:text-red-400 dark:hover:border-red-900 dark:hover:bg-red-950/30 transition-colors"
                      aria-label="Akkauntni unutish"
                      title="Akkauntni unutish"
                    >
                      <svg className="w-4 h-4 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm text-indigo-700 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300">
          Hisobingiz bo'lsa Kirish ni tanlang. Yangi foydalanuvchi bo'lsangiz Ro'yxatdan o'tish orqali akkaunt yarating.
        </div>

        <div className="card p-6">
          {savedAccounts.length > 0 && (
            <div className="flex items-center gap-3 mb-5">
              <div className="h-px flex-1 bg-gray-200 dark:bg-slate-700" />
              <span className="text-xs font-medium uppercase tracking-[0.2em] text-gray-400 dark:text-slate-500">
                yoki qo'lda
              </span>
              <div className="h-px flex-1 bg-gray-200 dark:bg-slate-700" />
            </div>
          )}

          <div className="flex bg-gray-100 dark:bg-slate-700 rounded-xl p-1 mb-6">
            {[['login', 'Kirish'], ['register', "Ro'yxatdan o'tish"]].map(([key, label]) => (
              <button
                key={key}
                onClick={() => {
                  setTab(key);
                  setError('');
                  setForm({ name: '', email: '', password: '' });
                }}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-150 ${
                  tab === key
                    ? 'bg-white dark:bg-slate-600 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 text-sm text-red-700 dark:text-red-400 mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {tab === 'register' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
                  Ism <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={set('name')}
                  placeholder="Ism Familiya"
                  className="input-field"
                  autoComplete="name"
                  autoFocus
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={form.email}
                onChange={set('email')}
                placeholder="email@example.com"
                className="input-field"
                autoComplete="email"
                autoFocus={tab === 'login'}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
                Parol <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                value={form.password}
                onChange={set('password')}
                placeholder={tab === 'register' ? 'Kamida 6 ta belgi' : 'Parolingizni kiriting'}
                className="input-field"
                autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
              />
            </div>

            <button type="submit" disabled={loading || googleLoading || Boolean(quickLoginId)} className="btn-primary w-full mt-2">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  {tab === 'login' ? 'Kirilmoqda...' : "Ro'yxatdan o'tilmoqda..."}
                </span>
              ) : tab === 'login' ? (
                'Kirish'
              ) : (
                "Ro'yxatdan o'tish"
              )}
            </button>
          </form>

          <div className="flex items-center gap-3 my-5">
            <div className="h-px flex-1 bg-gray-200 dark:bg-slate-700" />
            <span className="text-xs font-medium uppercase tracking-[0.2em] text-gray-400 dark:text-slate-500">
              google orqali
            </span>
            <div className="h-px flex-1 bg-gray-200 dark:bg-slate-700" />
          </div>

          <GoogleSignInButton
            clientId={googleClientId}
            onSuccess={handleGoogleLogin}
            onError={handleGoogleError}
            disabled={loading || googleLoading || Boolean(quickLoginId)}
          />
        </div>
      </div>
    </div>
  );
}
