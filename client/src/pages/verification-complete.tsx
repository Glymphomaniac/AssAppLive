import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { CheckCircle, XCircle, Clock, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { useQueryClient } from "@tanstack/react-query";

export default function VerificationComplete() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<"loading" | "verified" | "requires_input" | "processing" | "failed">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const checkVerificationStatus = async () => {
      const sessionId = localStorage.getItem("stripeIdentitySessionId");
      if (!sessionId) {
        setStatus("failed");
        setMessage("No verification session found. Please try again.");
        return;
      }

      try {
        const response = await fetch(`/api/stripe/identity/status/${sessionId}`, {
          credentials: "include",
        });
        
        if (!response.ok) {
          throw new Error("Failed to check verification status");
        }

        const data = await response.json();
        
        switch (data.status) {
          case "verified":
            setStatus("verified");
            setMessage("Your identity has been verified! You're now confirmed to be 21+.");
            localStorage.removeItem("stripeIdentitySessionId");
            queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
            break;
          case "requires_input":
            setStatus("requires_input");
            setMessage("Additional information is needed. Please complete the verification.");
            break;
          case "processing":
            setStatus("processing");
            setMessage("Your verification is being processed. This usually takes a few minutes.");
            break;
          default:
            setStatus("failed");
            setMessage("Verification could not be completed. Please try again.");
            localStorage.removeItem("stripeIdentitySessionId");
        }
      } catch (error) {
        console.error("Error checking verification:", error);
        setStatus("failed");
        setMessage("An error occurred while checking your verification status.");
      }
    };

    checkVerificationStatus();
  }, [queryClient]);

  const getStatusIcon = () => {
    switch (status) {
      case "loading":
      case "processing":
        return <Clock className="w-20 h-20 text-yellow-500 animate-pulse" />;
      case "verified":
        return <CheckCircle className="w-20 h-20 text-green-500" />;
      case "requires_input":
        return <Shield className="w-20 h-20 text-yellow-500" />;
      case "failed":
        return <XCircle className="w-20 h-20 text-red-500" />;
    }
  };

  const getStatusTitle = () => {
    switch (status) {
      case "loading":
        return "Checking Verification...";
      case "processing":
        return "Processing Verification";
      case "verified":
        return "Age Verified!";
      case "requires_input":
        return "More Info Needed";
      case "failed":
        return "Verification Failed";
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-md"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          {getStatusIcon()}
        </motion.div>
        
        <h1 className="text-2xl font-bold mt-6 mb-2">{getStatusTitle()}</h1>
        <p className="text-gray-400 mb-8">{message}</p>

        <div className="space-y-4">
          {status === "verified" && (
            <Button
              onClick={() => navigate("/verification")}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              data-testid="button-continue-darkstar"
            >
              Continue to DarkStar Verification
            </Button>
          )}

          {status === "requires_input" && (
            <Button
              onClick={() => navigate("/verification")}
              className="w-full bg-yellow-600 hover:bg-yellow-700"
              data-testid="button-retry-verification"
            >
              Complete Verification
            </Button>
          )}

          {status === "failed" && (
            <Button
              onClick={() => navigate("/verification")}
              className="w-full bg-red-600 hover:bg-red-700"
              data-testid="button-try-again"
            >
              Try Again
            </Button>
          )}

          {status === "processing" && (
            <Button
              onClick={() => window.location.reload()}
              variant="outline"
              className="w-full border-white/20"
              data-testid="button-refresh-status"
            >
              Refresh Status
            </Button>
          )}

          <Button
            onClick={() => navigate("/app")}
            variant="outline"
            className="w-full border-white/20"
            data-testid="button-back-to-app"
          >
            Back to App
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
