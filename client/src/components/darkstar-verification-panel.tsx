import { motion } from "framer-motion";
import { Shield, CheckCircle, Clock, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useVerificationStatus, VerificationStatus } from "@/hooks/useVerificationStatus";
import { cn } from "@/lib/utils";

interface StatusConfig {
  icon: React.ReactNode;
  title: string;
  description: string;
  buttonText?: string;
  buttonDisabled?: boolean;
  color: string;
}

const statusConfigs: Record<VerificationStatus, StatusConfig> = {
  unverified: {
    icon: <Shield className="w-8 h-8" />,
    title: "ID Verification Required",
    description: "Users shall submit their personal ID for verification. Not everyone will be accepted. Allow 72hrs for response. If denied, do not resubmit for 48hrs. If accepted, a fee of $19.99 will be charged for access to all features and two extra entry submissions for the first annual pool party. Date TBD.",
    buttonText: "Start Verification",
    color: "text-gray-400",
  },
  pending: {
    icon: <Clock className="w-8 h-8 animate-pulse" />,
    title: "Verification In Progress",
    description: "Your ID is being reviewed. This usually takes just a few minutes.",
    buttonText: "Checking...",
    buttonDisabled: true,
    color: "text-yellow-400",
  },
  verified: {
    icon: <CheckCircle className="w-8 h-8" />,
    title: "Verified",
    description: "You're verified! Access DarkStar exclusive features and events.",
    color: "text-accent",
  },
  failed: {
    icon: <XCircle className="w-8 h-8" />,
    title: "Verification Failed",
    description: "We couldn't verify your ID. Please try again with a valid government-issued ID.",
    buttonText: "Retry Verification",
    color: "text-red-400",
  },
};

interface DarkStarVerificationPanelProps {
  className?: string;
  compact?: boolean;
}

export function DarkStarVerificationPanel({ className, compact = false }: DarkStarVerificationPanelProps) {
  const { status, isLoading, isStarting, error, clearError, startVerification } = useVerificationStatus();
  
  if (isLoading) {
    return (
      <div className={cn("flex items-center justify-center p-4", className)}>
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  const config = statusConfigs[status];

  if (compact) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={cn(
          "flex items-center gap-3 p-3 rounded-lg border bg-card/50 backdrop-blur-sm",
          status === "verified" ? "border-accent/50" : "border-white/10",
          className
        )}
      >
        <div className={config.color}>{config.icon}</div>
        <div className="flex-1 min-w-0">
          <p className={cn("font-semibold text-sm", config.color)}>{config.title}</p>
          <p className="text-xs text-gray-500 truncate">{config.description}</p>
        </div>
        {config.buttonText && status !== "verified" && (
          <Button
            size="sm"
            variant={status === "failed" ? "destructive" : "default"}
            onClick={startVerification}
            disabled={config.buttonDisabled || isStarting}
            className="shrink-0"
            data-testid="button-verify-compact"
          >
            {isStarting ? <Loader2 className="w-4 h-4 animate-spin" /> : config.buttonText}
          </Button>
        )}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "p-6 rounded-xl border bg-gradient-to-b from-card/80 to-black/50 backdrop-blur-md",
        status === "verified" ? "border-accent/50" : "border-white/10",
        className
      )}
    >
      <div className="flex flex-col items-center text-center gap-4">
        <div className={cn(
          "p-4 rounded-full",
          status === "verified" ? "bg-accent/20" : "bg-white/5"
        )}>
          <div className={config.color}>{config.icon}</div>
        </div>
        
        <div className="space-y-2">
          <h3 className={cn("text-xl font-display font-bold", config.color)}>
            {config.title}
          </h3>
          <p className="text-gray-400 text-sm max-w-sm">
            {config.description}
          </p>
        </div>

        {error && (
          <p className="text-red-400 text-sm">{error}</p>
        )}

        {config.buttonText && status !== "verified" && (
          <Button
            size="lg"
            variant={status === "failed" ? "destructive" : "default"}
            onClick={startVerification}
            disabled={config.buttonDisabled || isStarting}
            className={cn(
              "font-heading font-bold tracking-wide mt-2",
              status === "unverified" && "bg-accent text-black hover:bg-accent/80"
            )}
            data-testid="button-start-verification"
          >
            {isStarting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Starting...
              </>
            ) : (
              config.buttonText
            )}
          </Button>
        )}

        {status === "verified" && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-accent/20 border border-accent/30">
            <CheckCircle className="w-4 h-4 text-accent" />
            <span className="text-accent text-sm font-semibold">DarkStar Verified</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
