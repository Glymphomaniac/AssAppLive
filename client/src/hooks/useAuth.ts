import { useQuery } from "@tanstack/react-query";
import type { User } from "@shared/schema";
import { getQueryFn } from "@/lib/queryClient";

export function useAuth() {
  const { data: user, isLoading } = useQuery<User | null>({
    queryKey: ["/api/auth/user"],
    queryFn: getQueryFn<User | null>({ on401: "returnNull" }),
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: "stale",
    refetchOnReconnect: "stale",
    refetchOnMount: "stale",
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
  };
}
