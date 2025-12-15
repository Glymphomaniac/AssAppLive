import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export type VerificationStatus = "unverified" | "pending" | "verified" | "failed";

interface VerificationStatusResponse {
  status: VerificationStatus;
}

interface CreateSessionResponse {
  url: string;
  sessionId: string;
}

export function useVerificationStatus() {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  const statusQuery = useQuery<VerificationStatusResponse>({
    queryKey: ["/api/stripe/identity/status"],
    refetchInterval: (query) => {
      if (query.state?.data?.status === "pending") {
        return 5000;
      }
      return false;
    },
  });

  const startVerificationMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/stripe/identity/create-session");
      return response.json() as Promise<CreateSessionResponse>;
    },
    onSuccess: () => {
      setError(null);
      queryClient.invalidateQueries({ queryKey: ["/api/stripe/identity/status"] });
    },
    onError: (err: Error) => {
      setError(err.message || "Failed to start verification. Please try again.");
    },
  });

  const startVerification = async () => {
    setError(null);
    try {
      const data = await startVerificationMutation.mutateAsync();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setError("No verification URL received. Please try again.");
      }
    } catch (err) {
      // Error already handled by onError callback
    }
  };

  const clearError = () => setError(null);

  return {
    status: statusQuery.data?.status ?? "unverified",
    isLoading: statusQuery.isLoading,
    isStarting: startVerificationMutation.isPending,
    error,
    clearError,
    startVerification,
    refetch: statusQuery.refetch,
  };
}
