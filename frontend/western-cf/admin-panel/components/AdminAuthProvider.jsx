"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { getSession, login, logout } from "../lib/auth";

const AuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await getSession();
        if (!mounted) return;
        if (res.ok) {
          setSession(res.data.session);
        } else {
          setSession(null);
          if (res.status >= 500 || res.status === 0) {
            setError("Backend is not reachable. Start the backend (npm run dev) to sign in.");
          }
        }
      } catch {
        if (mounted) {
          setSession(null);
          setError("Backend is not reachable. Start the backend (npm run dev) to sign in.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleLogin = async (email, password) => {
    setError(null);
    const res = await login(email, password);
    if (res.ok) {
      setSession(res.data.session);
      return { ok: true };
    }
    setError(res.data.error || "Invalid email or password");
    return { ok: false, error: res.data.error || "Invalid email or password" };
  };

  const handleLogout = async () => {
    await logout();
    setSession(null);
    setError(null);
  };

  return (
    <AuthContext.Provider value={{ session, loading, error, login: handleLogin, logout: handleLogout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used within AdminAuthProvider");
  return ctx;
}

export default AdminAuthProvider;
