import { useState, useEffect } from 'react';

export type User = {
  id: string;
  name: string;
  email: string;
};

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const session = localStorage.getItem('mpp_session');
    if (session) {
      try {
        setUser(JSON.parse(session));
      } catch {
        localStorage.removeItem('mpp_session');
      }
    }
    setLoading(false);
  }, []);

  const login = (email: string, password: string, remember: boolean): { success: boolean; error?: string } => {
    const usersRaw = localStorage.getItem('mpp_users');
    let users: Array<User & { password: string }> = [];
    if (usersRaw) {
      try { users = JSON.parse(usersRaw); } catch { /* ignore */ }
    }

    const found = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!found) {
      return { success: false, error: 'Invalid email or password.' };
    }

    const sessionUser: User = { id: found.id, name: found.name, email: found.email };
    localStorage.setItem('mpp_session', JSON.stringify(sessionUser));
    if (remember) {
      localStorage.setItem('mpp_remember', email);
    } else {
      localStorage.removeItem('mpp_remember');
    }
    setUser(sessionUser);
    return { success: true };
  };

  const signup = (name: string, email: string, password: string): { success: boolean; error?: string } => {
    const usersRaw = localStorage.getItem('mpp_users');
    let users: Array<User & { password: string }> = [];
    if (usersRaw) {
      try { users = JSON.parse(usersRaw); } catch { /* ignore */ }
    }

    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, error: 'An account with this email already exists.' };
    }

    const newUser = { id: crypto.randomUUID(), name, email, password };
    users.push(newUser);
    localStorage.setItem('mpp_users', JSON.stringify(users));

    const sessionUser: User = { id: newUser.id, name: newUser.name, email: newUser.email };
    localStorage.setItem('mpp_session', JSON.stringify(sessionUser));
    setUser(sessionUser);
    return { success: true };
  };

  const logout = () => {
    localStorage.removeItem('mpp_session');
    setUser(null);
  };

  const getRememberedEmail = (): string => {
    return localStorage.getItem('mpp_remember') || '';
  };

  return { user, loading, login, signup, logout, getRememberedEmail };
}
