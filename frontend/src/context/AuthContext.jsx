import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../services/endpoints.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('mb_user') || 'null'); } catch { return null; }
  });
  const [loading, setLoading] = useState(false);

  const persist = (token, u) => {
    localStorage.setItem('mb_token', token);
    localStorage.setItem('mb_user', JSON.stringify(u));
    setUser(u);
  };

  const login = async (creds) => {
    setLoading(true);
    try { const { token, user } = await authApi.login(creds); persist(token, user); return user; }
    finally { setLoading(false); }
  };

  const signup = async (data) => {
    setLoading(true);
    try { const { token, user } = await authApi.signup(data); persist(token, user); return user; }
    finally { setLoading(false); }
  };

  const logout = () => {
    localStorage.removeItem('mb_token');
    localStorage.removeItem('mb_user');
    setUser(null);
  };

  // Optional: refresh user on mount if token exists
  useEffect(() => {
    const t = localStorage.getItem('mb_token');
    if (t && user) {
      authApi.me().then(({ user }) => { setUser(user); localStorage.setItem('mb_user', JSON.stringify(user)); }).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
