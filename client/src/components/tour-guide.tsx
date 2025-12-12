import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { X, ChevronRight, ChevronLeft, Radar, Wind, Flame, Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface TourStep {
  target: string;
  title: string;
  content: string;
  position: "top" | "bottom" | "left" | "right";
  icon?: React.ReactNode;
}

const tourSteps: TourStep[] = [
  {
    target: "[data-tour='radar']",
    title: "Radar",
    content: "Find matches near you. See who's in your area with our location-based radar.",
    position: "bottom",
    icon: <Radar className="w-5 h-5 text-cyan-400" />,
  },
  {
    target: "[data-tour='drift']",
    title: "DarkStar Drift",
    content: "Roulette-style profile streaming. Skip or connect with a swipe.",
    position: "bottom",
    icon: <Wind className="w-5 h-5 text-purple-400" />,
  },
  {
    target: "[data-tour='vote']",
    title: "BootyVote",
    content: "Daily voting game. Rate profiles and see how you rank.",
    position: "bottom",
    icon: <Flame className="w-5 h-5 text-orange-500" />,
  },
  {
    target: "[data-tour='tiers']",
    title: "Tier Up",
    content: "Unlock premium features. Go VIP or apply for exclusive DarkStar status.",
    position: "top",
    icon: <Star className="w-5 h-5 text-yellow-400" />,
  },
];

interface TourGuideProps {
  onComplete: () => void;
}

export function TourGuide({ onComplete }: TourGuideProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    const updateTargetPosition = () => {
      const step = tourSteps[currentStep];
      const target = document.querySelector(step.target);
      if (target) {
        const rect = target.getBoundingClientRect();
        setTargetRect(rect);
        target.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    };

    updateTargetPosition();
    window.addEventListener("resize", updateTargetPosition);
    return () => window.removeEventListener("resize", updateTargetPosition);
  }, [currentStep]);

  const step = tourSteps[currentStep];

  const getTooltipPosition = () => {
    if (!targetRect) return { top: "50%", left: "50%" };

    const padding = 16;
    const tooltipWidth = 320;
    const tooltipHeight = 180;

    switch (step.position) {
      case "bottom":
        return {
          top: targetRect.bottom + padding,
          left: Math.max(padding, Math.min(targetRect.left + targetRect.width / 2 - tooltipWidth / 2, window.innerWidth - tooltipWidth - padding)),
        };
      case "top":
        return {
          top: targetRect.top - tooltipHeight - padding,
          left: Math.max(padding, Math.min(targetRect.left + targetRect.width / 2 - tooltipWidth / 2, window.innerWidth - tooltipWidth - padding)),
        };
      case "left":
        return {
          top: targetRect.top + targetRect.height / 2 - tooltipHeight / 2,
          left: targetRect.left - tooltipWidth - padding,
        };
      case "right":
        return {
          top: targetRect.top + targetRect.height / 2 - tooltipHeight / 2,
          left: targetRect.right + padding,
        };
      default:
        return { top: "50%", left: "50%" };
    }
  };

  const handleNext = () => {
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  const tooltipPos = getTooltipPosition();

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100]"
      >
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={handleSkip} />

        {targetRect && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute pointer-events-none"
            style={{
              top: targetRect.top - 4,
              left: targetRect.left - 4,
              width: targetRect.width + 8,
              height: targetRect.height + 8,
              boxShadow: "0 0 0 9999px rgba(0,0,0,0.8)",
              borderRadius: "12px",
              border: "2px solid rgba(168, 85, 247, 0.8)",
            }}
          >
            <div className="absolute inset-0 rounded-xl animate-pulse bg-primary/20" />
          </motion.div>
        )}

        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="absolute z-[101] w-80 bg-card border border-white/10 rounded-xl p-5 shadow-2xl"
          style={{
            top: typeof tooltipPos.top === "number" ? tooltipPos.top : tooltipPos.top,
            left: typeof tooltipPos.left === "number" ? tooltipPos.left : tooltipPos.left,
          }}
          data-testid={`tour-step-${currentStep}`}
        >
          <button
            onClick={handleSkip}
            className="absolute top-3 right-3 text-gray-500 hover:text-white transition-colors"
            data-testid="button-skip-tour"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
              {step.icon}
            </div>
            <h3 className="font-display font-bold text-lg text-white">{step.title}</h3>
          </div>

          <p className="text-gray-400 text-sm mb-4 leading-relaxed">{step.content}</p>

          <div className="flex items-center justify-between">
            <div className="flex gap-1">
              {tourSteps.map((_, index) => (
                <div
                  key={index}
                  className={cn(
                    "w-2 h-2 rounded-full transition-colors",
                    index === currentStep ? "bg-primary" : "bg-white/20"
                  )}
                />
              ))}
            </div>

            <div className="flex gap-2">
              {currentStep > 0 && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handlePrev}
                  className="text-gray-400 hover:text-white"
                  data-testid="button-prev-step"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
              )}
              <Button
                size="sm"
                onClick={handleNext}
                className="bg-primary hover:bg-primary/80 font-heading"
                data-testid="button-next-step"
              >
                {currentStep === tourSteps.length - 1 ? "Get Started" : "Next"}
                {currentStep < tourSteps.length - 1 && <ChevronRight className="w-4 h-4 ml-1" />}
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
