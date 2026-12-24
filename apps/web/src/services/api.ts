import axios from "axios";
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

type RetryableRequest = {
  _retry?: boolean;
  url?: string;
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
    .then((result) => result);
}

export function refreshWebSession(): Promise<unknown> {
  if (!refreshRequest) {
    refreshRequest = withWebSessionRefreshLock(() =>
      api.post("/auth/web/refresh").then(({ data }) => data),
    )
      .finally(() => {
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
      useAuthStore.getState().clearAuth();
      window.dispatchEvent(new Event("auth:expired"));
      return Promise.reject(error);
    }

    request._retry = true;
    try {
      await refreshWebSession();
      return api.request(request);
    } catch {
      useAuthStore.getState().clearAuth();
      window.dispatchEvent(new Event("auth:expired"));
      return Promise.reject(error);
    } finally {
      refreshRequest = null;
    }
  },
);
