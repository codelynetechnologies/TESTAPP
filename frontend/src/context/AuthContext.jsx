import { createContext, useMemo, useState } from "react";

export const AuthContext = createContext(null);

const TOKEN_KEY = "attendance_token";
const USER_KEY = "attendance_user";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem(USER_KEY);
    if (!saved) return null;
    try {
      return JSON.parse(saved);
    } catch {
      localStorage.removeItem(USER_KEY);
      return null;
    }
  });

  const login = ({ token: jwtToken, user: payloadUser }) => {
    localStorage.setItem(TOKEN_KEY, jwtToken);
    localStorage.setItem(USER_KEY, JSON.stringify(payloadUser));
    setToken(jwtToken);
    setUser(payloadUser);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      login,
      logout
    }),
    [token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}
