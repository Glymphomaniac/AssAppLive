import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface PulseButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  glowColor?: string;
}

export function PulseButton({ children, className, glowColor = "var(--primary)", ...props }: PulseButtonProps) {
  return (
    <div className="relative group">
      <motion.div
        className="absolute -inset-1 rounded-lg opacity-75 blur-lg group-hover:opacity-100 transition duration-200"
        style={{ backgroundColor: glowColor }}
        animate={{
          scale: [1, 1.05, 1],
          opacity: [0.5, 0.8, 0.5],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <Button
        className={cn(
          "relative w-full bg-black text-white border border-white/10 hover:bg-black/80 uppercase tracking-widest font-heading font-bold py-6 px-8 text-lg rounded-lg overflow-hidden",
          className
        )}
        {...props}
      >
        <span className="relative z-10">{children}</span>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
      </Button>
    </div>
  );
}
