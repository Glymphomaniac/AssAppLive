import { motion } from "framer-motion";
import { XCircle, ArrowLeft, CreditCard } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function CheckoutCancel() {
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
      <div className="fixed inset-0 z-0 bg-gradient-to-b from-gray-900/20 via-black to-black pointer-events-none" />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10 max-w-md w-full text-center space-y-6"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="w-24 h-24 mx-auto bg-gray-800 rounded-full flex items-center justify-center"
        >
          <XCircle className="w-12 h-12 text-gray-400" />
        </motion.div>

        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-display font-black uppercase tracking-tighter text-white">
            Payment Cancelled
          </h1>
          <p className="text-gray-400 text-lg">
            No worries. Your card hasn't been charged.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-card/30 border border-white/10 rounded-xl p-6 text-gray-400 text-sm"
        >
          <p>
            Changed your mind? You can always upgrade later from your profile or subscription page.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="flex flex-col gap-3"
        >
          <Link href="/subscription">
            <Button 
              className="w-full bg-primary hover:bg-primary/80 font-heading font-bold h-12"
              data-testid="button-try-again"
            >
              <CreditCard className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          </Link>
          <Link href="/app">
            <Button 
              variant="outline" 
              className="w-full border-white/20 font-heading h-12"
              data-testid="button-go-back"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to App
            </Button>
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}
