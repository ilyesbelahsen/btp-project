import axios, { type InternalAxiosRequestConfig } from "axios";
import { useAuthStore } from "@/stores/auth.store";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL;

if (!apiBaseUrl) {
  throw new Error("NEXT_PUBLIC_API_URL must be defined");
}

export const api = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

type RetryableRequest = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

let refreshRequest: Promise<unknown> | null = null;

function withWebSessionRefreshLock<T>(
  refresh: () => Promise<T>,
): Promise<T> {
  if (typeof navigator === "undefined" || !("locks" in navigator)) {
    return refresh();
  }

  return navigator.locks
    .request<Promise<T>>("btp-web-session-refresh", refresh)
    .then((refreshResult) => refreshResult);
}

function expireWebSession(): void {
  useAuthStore.getState().clearAuth();
  window.dispatchEvent(new Event("auth:expired"));
}

export function refreshWebSession(): Promise<unknown> {
  if (!refreshRequest) {
    refreshRequest = withWebSessionRefreshLock(() =>
      api.post<unknown>("/auth/web/refresh").then(({ data }) => data),
    ).finally(() => {
      refreshRequest = null;
    });
  }

  return refreshRequest;
}

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || error.response?.status !== 401) {
      return Promise.reject(error);
    }

    const request = error.config as RetryableRequest | undefined;
    if (request?.url === "/auth/web/login") {
      return Promise.reject(error);
    }

    if (!request || request._retry || request.url === "/auth/web/refresh") {
      expireWebSession();
      return Promise.reject(error);
    }

    request._retry = true;
    try {
      await refreshWebSession();
    } catch {
      expireWebSession();
      return Promise.reject(error);
    }

    return api.request(request);
  },
);
