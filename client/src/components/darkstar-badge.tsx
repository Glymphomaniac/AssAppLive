import { motion } from "framer-motion";
import badgeImage from "@assets/generated_images/glowing_darkstar_verified_badge.png";

export function DarkStarBadge({ className }: { className?: string }) {
  return (
    <motion.div 
      className={className}
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ 
        type: "spring",
        stiffness: 260,
        damping: 20 
      }}
      whileHover={{ scale: 1.1, rotate: 5 }}
    >
      <div className="relative w-16 h-16 md:w-24 md:h-24">
         <motion.div
            className="absolute inset-0 rounded-full bg-primary/20 blur-xl"
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
            transition={{ duration: 3, repeat: Infinity }}
         />
         <img 
            src={badgeImage} 
            alt="DarkStar Verified" 
            className="w-full h-full object-contain relative z-10 drop-shadow-[0_0_15px_rgba(168,85,247,0.5)]"
         />
      </div>
    </motion.div>
  );
}
