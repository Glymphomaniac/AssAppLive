import { useEffect } from "react";
import { motion } from "framer-motion";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function CheckoutSuccess() {
  useEffect(() => {
    const timer = setTimeout(() => {
      window.location.href = "/app";
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center">
      <div className="fixed inset-0 bg-gradient-to-b from-green-900/20 via-black to-black pointer-events-none" />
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
          <CheckCircle className="w-24 h-24 text-green-500 mx-auto" />
        </motion.div>
        <h1 className="text-4xl font-display font-bold text-green-400">Payment Successful!</h1>
        <p className="text-gray-400 max-w-md">
          Welcome to the inner circle. Your subscription is now active.
        </p>
        <p className="text-sm text-gray-500">Redirecting to app in 5 seconds...</p>
        <Link href="/app">
          <Button className="bg-green-600 hover:bg-green-700" data-testid="button-go-to-app">
            Go to App Now
          </Button>
        </Link>
      </motion.div>
    </div>
  );
}
