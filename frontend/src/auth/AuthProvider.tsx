import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AuthContext, type AuthStatus, type User } from "./authContext";
import {
  api,
  refreshAccessToken,
  setAccessToken,
  setAuthLostHandler,
} from "../lib/api";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  useEffect(() => {
    setAuthLostHandler(() => {
      setUser(null);
      setStatus("anonymous");
    });

    refreshAccessToken()
      .then(() => api.get<{ user: User }>("/auth/me"))
      .then((res) => {
        setUser(res.data.user);
        setStatus("authenticated");
      })
      .catch(() => {
        setAccessToken(null);
        setStatus("anonymous");
      });
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.post<{ accessToken: string; user: User }>(
      "/auth/login",
      {
        email,
        password,
      },
    );
    setAccessToken(res.data.accessToken);
    setUser(res.data.user);
    setStatus("authenticated");
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setAccessToken(null);
      setUser(null);
      setStatus("anonymous");
    }
  }, []);

  const value = useMemo(
    () => ({ user, status, login, logout }),
    [user, status, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
