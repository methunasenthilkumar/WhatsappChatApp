import React, { createContext, useContext, useEffect, useState } from 'react';
import { loginRequest, registerRequest, getMe } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    async function fetchMe() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const me = await getMe();
        setUser(me);
      } catch {
        setToken(null);
        localStorage.removeItem('token');
      } finally {
        setLoading(false);
      }
    }
    fetchMe();
  }, [token]);

  const login = async (phoneNumber, password) => {
    const { token: t, user: u } = await loginRequest(phoneNumber, password);
    setToken(t);
    setUser(u);
    localStorage.setItem('token', t);
  };

  const register = async (name, phoneNumber, password) => {
    const { token: t, user: u } = await registerRequest(
      name,
      phoneNumber,
      password
    );
    setToken(t);
    setUser(u);
    localStorage.setItem('token', t);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}


