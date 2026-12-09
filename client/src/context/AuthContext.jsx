import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { TOKEN_KEY } from '../api/client.js';
import { authApi } from '../api/services.js';

const AuthContext = createContext(null);

const storage = {
  get: () => {
    try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
  },
  set: (t) => {
    try { localStorage.setItem(TOKEN_KEY, t); } catch { /* ignore */ }
  },
  clear: () => {
    try { localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
  },
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  const logout = useCallback(() => {
    storage.clear();
    setUser(null);
  }, []);

  // Restore the session on first load
  useEffect(() => {
    if (!storage.get()) {
      setInitializing(false);
      return;
    }
    authApi
      .me()
      .then((res) => setUser(res.user))
      .catch(() => storage.clear())
      .finally(() => setInitializing(false));
  }, []);

  // Any 401 from the API logs the user out
  useEffect(() => {
    const onUnauthorized = () => {
      if (storage.get()) logout();
    };
    window.addEventListener('auth:unauthorized', onUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', onUnauthorized);
  }, [logout]);

  const saveSession = useCallback(({ token, user: u }) => {
    if (token) storage.set(token);
    setUser(u);
    return u;
  }, []);

  const value = useMemo(
    () => ({
      user,
      initializing,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'admin',
      login: async (email, password, role) => saveSession(await authApi.login({ email, password, role })),
      register: async (body) => saveSession(await authApi.register(body)),
      saveSession,
      setUser,
      logout,
    }),
    [user, initializing, saveSession, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
