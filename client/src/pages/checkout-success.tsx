import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle, ArrowRight, Sparkles, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function CheckoutSuccess() {
  const queryClient = useQueryClient();
  const [isNavigating, setIsNavigating] = useState(false);

  // Refetch user data to ensure tier is updated
  const { data: userData, isLoading: userLoading, refetch } = useQuery({
    queryKey: ["/api/auth/user"],
    staleTime: 0, // Always fetch fresh data
  });

  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    queryClient.invalidateQueries({ queryKey: ["/api/stripe/subscription"] });
  }, [queryClient]);

  const handleStartExploring = async () => {
    setIsNavigating(true);
    // Ensure user data is fresh before navigating
    await refetch();
    // Small delay to ensure state updates
    setTimeout(() => {
      window.location.href = "/app";
    }, 100);
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
      <div className="fixed inset-0 z-0 bg-gradient-to-b from-primary/10 via-black to-black pointer-events-none" />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10 max-w-md w-full text-center space-y-6"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="w-24 h-24 mx-auto bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center"
        >
          <CheckCircle className="w-12 h-12 text-white" />
        </motion.div>

        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-display font-black uppercase tracking-tighter">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
              Welcome to the Club
            </span>
          </h1>
          <p className="text-gray-400 text-lg">
            Your subscription is now active. Time to get wet.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-card/50 border border-primary/30 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-center gap-2 text-primary">
            <Sparkles className="w-5 h-5" />
            <span className="font-heading font-bold">New Perks Unlocked</span>
          </div>
          <ul className="text-sm text-gray-300 space-y-2">
            <li>• Unlimited matches</li>
            <li>• See who likes you</li>
            <li>• Priority placement</li>
            <li>• Ad-free experience</li>
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="flex flex-col gap-3"
        >
          <Button 
            className="w-full bg-primary hover:bg-primary/80 font-heading font-bold h-12"
            data-testid="button-go-to-app"
            onClick={handleStartExploring}
            disabled={isNavigating || userLoading}
          >
            {isNavigating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Loading...
              </>
            ) : (
              <>
                Start Exploring
                <ArrowRight className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
          <Link href="/subscription">
            <Button 
              variant="outline" 
              className="w-full border-white/20 font-heading h-12"
              data-testid="button-view-subscription"
            >
              View Subscription Details
            </Button>
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}
