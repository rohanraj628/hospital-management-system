import { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

const normalizeUser = (u) => {
  if (!u) return u;
  const role = typeof u.role === 'string' ? u.role.trim().toUpperCase() : u.role;
  return { ...u, role };
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('hms_user');
    return storedUser ? normalizeUser(JSON.parse(storedUser)) : null;
  });

  const login = (userData) => {
    const normalized = normalizeUser(userData);
    setUser(normalized);
    localStorage.setItem('hms_user', JSON.stringify(normalized));
    // Store token separately for easy retrieval
    if (normalized.token) {
      localStorage.setItem('hms_token', normalized.token);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('hms_user');
    localStorage.removeItem('hms_token');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

/** Helper: returns headers with Authorization bearer token */
export function authHeaders() {
  const token = localStorage.getItem('hms_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

/** Helper: authenticated fetch wrapper */
export async function authFetch(url, options = {}) {
  const token = localStorage.getItem('hms_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };
  return fetch(url, { ...options, headers });
}
