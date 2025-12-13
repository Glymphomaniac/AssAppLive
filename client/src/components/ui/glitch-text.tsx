import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface GlitchTextProps {
  text: string;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

export function GlitchText({ text, className, size = "lg" }: GlitchTextProps) {
  const sizeClasses = {
    sm: "text-xl",
    md: "text-3xl",
    lg: "text-5xl md:text-7xl",
    xl: "text-6xl md:text-9xl",
  };

  return (
    <div className={cn("relative inline-block group", className)}>
      <motion.span
        className={cn(
          "relative z-10 block font-display font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-gray-400",
          sizeClasses[size]
        )}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {text}
      </motion.span>
      <span
        className={cn(
          "absolute top-0 left-0 -z-10 block text-primary opacity-0 group-hover:opacity-70 transition-opacity duration-100 font-display font-black tracking-tighter glitch-effect",
          sizeClasses[size]
        )}
        data-text={text}
        aria-hidden="true"
      >
        {text}
      </span>
      <span
        className={cn(
          "absolute top-0 left-0 -z-10 block text-accent opacity-0 group-hover:opacity-70 transition-opacity duration-100 delay-75 font-display font-black tracking-tighter",
          sizeClasses[size]
        )}
        style={{ transform: "translate(-2px, 2px)" }}
        aria-hidden="true"
      >
        {text}
      </span>
    </div>
  );
}
