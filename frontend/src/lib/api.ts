import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

export const API_URL: string =
  import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export const api = axios.create({ baseURL: API_URL, withCredentials: true });

let accessToken: string | null = null;
let refreshPromise: Promise<string> | null = null;
let onAuthLost: () => void = () => undefined;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function setAuthLostHandler(handler: () => void) {
  onAuthLost = handler;
}

export function refreshAccessToken(): Promise<string> {
  refreshPromise ??= api
    .post<{ accessToken: string }>("/auth/refresh")
    .then((res) => {
      accessToken = res.data.accessToken;
      return res.data.accessToken;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

const NO_REFRESH = [
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
  "/auth/verify-email",
  "/auth/resend-verification",
];

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;

    if (
      error.response?.status !== 401 ||
      !original ||
      original._retried ||
      NO_REFRESH.some((path) => original.url?.startsWith(path))
    ) {
      throw error;
    }
    original._retried = true;

    try {
      await refreshAccessToken();
      return await api(original);
    } catch {
      setAccessToken(null);
      onAuthLost();
      throw error;
    }
  },
);
