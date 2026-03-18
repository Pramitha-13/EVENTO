import { useState, useEffect } from 'react';

const AUTH_KEY = 'campuspulse_admin_auth';

export function useAdminAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      const auth = localStorage.getItem(AUTH_KEY);
      setIsAuthenticated(auth === 'true');
      setIsChecking(false);
    };
    checkAuth();
  }, []);

  const login = (password: string) => {
    if (password === 'admin123') {
      localStorage.setItem(AUTH_KEY, 'true');
      setIsAuthenticated(true);
      return true;
    }
    return false;
  };

  const logout = () => {
    localStorage.removeItem(AUTH_KEY);
    setIsAuthenticated(false);
  };

  return { isAuthenticated, isChecking, login, logout };
}
