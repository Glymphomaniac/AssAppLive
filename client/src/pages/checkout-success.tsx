import { motion } from "framer-motion";
import { CheckCircle, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function CheckoutSuccess() {
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center space-y-6 max-w-md"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
        >
          <CheckCircle className="w-24 h-24 text-green-500 mx-auto" />
        </motion.div>
        
        <h1 className="text-4xl font-display font-black uppercase tracking-tight">
          Welcome to the <span className="text-primary">VIP</span>
        </h1>
        
        <p className="text-gray-400 text-lg">
          Your subscription is now active. Time to get what you came for.
        </p>

        <div className="pt-4">
          <Link href="/radar">
            <Button 
              className="bg-primary hover:bg-primary/80 text-white font-heading font-bold px-8 py-6 text-lg"
              data-testid="button-continue"
            >
              Continue <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
