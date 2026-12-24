"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useAuthStore } from "@/stores/auth.store";

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((state) => state.user);
  const sessionScope = user
    ? JSON.stringify([user.companyId, user.id, user.role])
    : "anonymous";

  return (
    <SessionQueryProvider key={sessionScope}>
      {children}
    </SessionQueryProvider>
  );
}

function SessionQueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  useEffect(() => {
    return () => queryClient.clear();
  }, [queryClient]);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
