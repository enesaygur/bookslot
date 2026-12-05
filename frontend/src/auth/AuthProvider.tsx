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
import { useQueryClient } from "@tanstack/react-query";

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  useEffect(() => {
    setAuthLostHandler(() => {
      queryClient.clear();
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
  }, [queryClient]);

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
      queryClient.clear();
      setUser(null);
      setStatus("anonymous");
    }
  }, [queryClient]);

  const value = useMemo(
    () => ({ user, status, login, logout }),
    [user, status, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
