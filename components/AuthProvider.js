"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";

const AuthContext = createContext({ user: null, isPlatformAdmin: false, loading: true, refresh: async () => {} });
export const useAuth = () => useContext(AuthContext);

export default function AuthProvider({ children }) {
  const [state, setState] = useState({ user: null, isPlatformAdmin: false, loading: true });
  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      setState({ user: data.user || null, isPlatformAdmin: Boolean(data.isPlatformAdmin), loading: false });
    } catch {
      setState({ user: null, isPlatformAdmin: false, loading: false });
    }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  return <AuthContext.Provider value={{ ...state, refresh }}>{children}</AuthContext.Provider>;
}
