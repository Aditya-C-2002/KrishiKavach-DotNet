import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = sessionStorage.getItem('token');
    const storedUser = sessionStorage.getItem('user');

    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        const parsed = JSON.parse(storedUser);
        if (parsed) {
          if (!parsed.fullName || parsed.username?.toLowerCase().includes('anuj')) {
            parsed.fullName = 'Anuj';
            parsed.name = 'Anuj';
          }
          setUser(parsed);
        }
      } catch (e) {
        console.error('Failed to parse user session:', e);
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  const loginSession = (authData) => {
    // authData = { token, role, userId, username, email, farmerId, insurerId, inspectorId }
    const tokenVal = authData.token;
    const computedName = authData.username?.toLowerCase().includes('anuj')
      ? 'Anuj'
      : (authData.fullName || authData.name || authData.username);

    const userData = {
      userId: authData.userId,
      username: authData.username,
      fullName: computedName,
      name: computedName,
      email: authData.email,
      role: authData.role,
      farmerId: authData.farmerId || authData.userId,
      insurerId: authData.insurerId || authData.userId,
      inspectorId: authData.inspectorId || authData.userId,
    };

    setToken(tokenVal);
    setUser(userData);

    sessionStorage.setItem('token', tokenVal);
    sessionStorage.setItem('user', JSON.stringify(userData));
  };

  const logoutSession = () => {
    setToken(null);
    setUser(null);
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        role: user?.role || null,
        loginSession,
        logoutSession,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
