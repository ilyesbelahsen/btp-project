import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/features/auth/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";

type SessionStatus =
  | "checking"
  | "authenticated"
  | "unauthenticated"
  | "error";

export function useDashboardSession() {
  const user = useAuthStore((state) => state.user);
  const setAuth = useAuthStore((state) => state.setAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const router = useRouter();
  const [sessionStatus, setSessionStatus] = useState<SessionStatus>(() =>
    user ? "authenticated" : "checking",
  );

  const verifySession = useCallback(
    () =>
      authService
        .refresh()
        .then(({ user: verifiedUser }) => {
          setAuth(verifiedUser);
          setSessionStatus("authenticated");
        })
        .catch((error: unknown) => {
          clearAuth();
          if (axios.isAxiosError(error) && error.response?.status === 401) {
            setSessionStatus("unauthenticated");
            router.replace("/login");
            return;
          }
          setSessionStatus("error");
        }),
    [clearAuth, router, setAuth],
  );

  useEffect(() => {
    const redirectToLogin = () => {
      clearAuth();
      setSessionStatus("unauthenticated");
      router.replace("/login");
    };
    window.addEventListener("auth:expired", redirectToLogin);
    if (!user) void verifySession();
    return () => window.removeEventListener("auth:expired", redirectToLogin);
  }, [clearAuth, router, user, verifySession]);

  return { user, clearAuth, sessionStatus, setSessionStatus, verifySession };
}
