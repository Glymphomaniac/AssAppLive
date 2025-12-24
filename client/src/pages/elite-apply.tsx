import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { ArrowLeft, Gem, Clock, CheckCircle, XCircle, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";

export default function EliteApply() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [statement, setStatement] = useState("");
  const [showApplyForm, setShowApplyForm] = useState(false);

  const { data: eligibility, isLoading: checkingEligibility } = useQuery({
    queryKey: ["/api/elite/can-apply"],
  });

  const { data: application, isLoading: loadingStatus } = useQuery({
    queryKey: ["/api/elite/status"],
  });

  const applyMutation = useMutation({
    mutationFn: async (darkstarStatement: string) => {
      const response = await apiRequest("POST", "/api/elite/apply", {
        darkstarStatement,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/elite/status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/elite/can-apply"] });
      setShowApplyForm(false);
      toast({
        title: "Application Submitted",
        description: "Your DarkStar statement is under review. We'll be in touch.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Submit",
        description: error.message || "Please try again later.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (statement.trim().length < 50) {
      toast({
        title: "Statement Too Short",
        description: "Please share more about your personal DarkStar vision (at least 50 characters).",
        variant: "destructive",
      });
      return;
    }
    applyMutation.mutate(statement);
  };

  const formatTimeRemaining = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = date.getTime() - now.getTime();
    
    if (diff <= 0) return "Now";
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const isLoading = checkingEligibility || loadingStatus;

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="sticky top-0 z-50 bg-black/90 backdrop-blur-sm border-b border-white/5">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/tiers">
            <Button variant="ghost" size="icon" className="text-white/70 hover:text-white">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Gem className="w-5 h-5 text-purple-400" />
            <h1 className="text-lg font-bold">Just the Tip</h1>
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
          </div>
        ) : application?.status === "approved" ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-12"
          >
            <div 
              className="w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center"
              style={{ 
                backgroundColor: "#9B30FF",
                boxShadow: "0 0 30px rgba(155, 48, 255, 0.5)"
              }}
            >
              <CheckCircle className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Welcome to the Elite</h2>
            <p className="text-white/70 mb-6">
              You have exclusive access to Just the Tip tier and the Pool Party.
            </p>
            <Button
              onClick={() => navigate("/app")}
              className="bg-purple-600 hover:bg-purple-700"
              data-testid="button-enter-elite"
            >
              Enter the Party
            </Button>
          </motion.div>
        ) : application?.status === "pending" ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-yellow-500/20 flex items-center justify-center">
              <Clock className="w-12 h-12 text-yellow-400" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Application Pending</h2>
            <p className="text-white/70 mb-4">
              Your DarkStar statement is being reviewed by our elite members.
            </p>
            <div className="bg-white/5 rounded-lg p-4 text-left">
              <p className="text-sm text-white/50 mb-2">Your Statement:</p>
              <p className="text-white/80 italic">"{application.darkstarStatement}"</p>
            </div>
          </motion.div>
        ) : application?.status === "rejected" && !showApplyForm ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-red-500/20 flex items-center justify-center">
              <XCircle className="w-12 h-12 text-red-400" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Not This Time</h2>
            <p className="text-white/70 mb-4">
              Your application wasn't approved, but you can try again.
            </p>
            {!eligibility?.canApply && eligibility?.canReapplyAt && (
              <p className="text-sm text-white/50 mb-6">
                You can reapply in: {formatTimeRemaining(eligibility.canReapplyAt)}
              </p>
            )}
            {eligibility?.canApply && (
              <Button
                onClick={() => {
                  setStatement("");
                  setShowApplyForm(true);
                }}
                className="bg-purple-600 hover:bg-purple-700"
                data-testid="button-reapply"
              >
                Apply Again
              </Button>
            )}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="text-center">
              <div 
                className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center"
                style={{ 
                  background: "linear-gradient(135deg, #9B30FF, #E75480)",
                  boxShadow: "0 0 30px rgba(155, 48, 255, 0.4)"
                }}
              >
                <span className="text-3xl">💎</span>
              </div>
              <h2 className="text-2xl font-bold mb-2">Premium Elite Application</h2>
              <p className="text-white/70">
                "Just the Tip" is invite-only. Tell us what makes you a DarkStar.
              </p>
            </div>

            <div className="bg-white/5 rounded-xl p-4 space-y-3">
              <h3 className="font-semibold text-purple-300">What You Get:</h3>
              <ul className="space-y-2 text-sm text-white/80">
                <li className="flex items-center gap-2">
                  <span className="text-purple-400">✦</span>
                  Unlimited video + live feeds
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-purple-400">✦</span>
                  VIP placement in all features
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-purple-400">✦</span>
                  Fast-lane verification
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-purple-400">✦</span>
                  Exclusive Pool Party access
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-purple-400">✦</span>
                  AssRadar™ • BootyRoulette™ • MoodMatch™
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-white/80">
                Your Personal DarkStar Statement
              </label>
              <Textarea
                value={statement}
                onChange={(e) => setStatement(e.target.value)}
                placeholder="What's your vision? What makes you elite? Share your unique energy and why you belong in the inner circle..."
                className="min-h-[150px] bg-white/5 border-white/10 text-white placeholder:text-white/40 resize-none"
                data-testid="input-darkstar-statement"
              />
              <p className={cn(
                "text-xs text-right",
                statement.length < 50 ? "text-white/40" : "text-green-400"
              )}>
                {statement.length}/50 minimum
              </p>
            </div>

            <Button
              onClick={handleSubmit}
              disabled={statement.trim().length < 50 || applyMutation.isPending}
              className="w-full py-6 text-base font-bold uppercase tracking-wider"
              style={{
                background: statement.trim().length >= 50 
                  ? "linear-gradient(135deg, #9B30FF, #E75480)" 
                  : undefined,
                boxShadow: statement.trim().length >= 50 
                  ? "0 0 20px rgba(155, 48, 255, 0.4)" 
                  : undefined,
              }}
              data-testid="button-submit-application"
            >
              {applyMutation.isPending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Submit Application
                </>
              )}
            </Button>

            <p className="text-xs text-center text-white/40">
              Applications are reviewed by elite members. 
              If rejected, you may reapply after 72 hours.
            </p>
          </motion.div>
        )}
      </main>
    </div>
  );
}
