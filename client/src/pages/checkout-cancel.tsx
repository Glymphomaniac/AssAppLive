import { motion } from "framer-motion";
import { XCircle, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function CheckoutCancel() {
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
          <XCircle className="w-24 h-24 text-gray-500 mx-auto" />
        </motion.div>
        
        <h1 className="text-4xl font-display font-black uppercase tracking-tight">
          Changed Your Mind?
        </h1>
        
        <p className="text-gray-400 text-lg">
          No worries. Your checkout was cancelled. Come back when you're ready.
        </p>

        <div className="pt-4">
          <Link href="/">
            <Button 
              variant="outline"
              className="font-heading font-bold px-8 py-6 text-lg"
              data-testid="button-go-back"
            >
              <ArrowLeft className="mr-2 w-5 h-5" /> Go Back
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
