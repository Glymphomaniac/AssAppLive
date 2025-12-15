import { motion } from "framer-motion";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function CheckoutCancel() {
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center">
      <div className="fixed inset-0 bg-gradient-to-b from-red-900/20 via-black to-black pointer-events-none" />
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10 text-center space-y-6 p-8"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring" }}
        >
          <XCircle className="w-24 h-24 text-red-500 mx-auto" />
        </motion.div>
        <h1 className="text-4xl font-display font-bold text-red-400">Payment Cancelled</h1>
        <p className="text-gray-400 max-w-md">
          No worries. You can always come back when you're ready.
        </p>
        <Link href="/app">
          <Button variant="outline" className="border-red-500/50 text-red-400 hover:bg-red-500/10" data-testid="button-back-to-app">
            Back to App
          </Button>
        </Link>
      </motion.div>
    </div>
  );
}
