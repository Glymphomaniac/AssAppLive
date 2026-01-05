import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Loader2, MapPin, ChevronRight, ChevronLeft, Shield } from "lucide-react";
import { SelfieCapture } from "@/components/selfie-capture";

type Step = "profile" | "location" | "verify";

export default function Onboarding() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [step, setStep] = useState<Step>("profile");
  const [formData, setFormData] = useState({
    age: 21,
    bio: "",
    latitude: null as number | null,
    longitude: null as number | null,
  });

  const [gettingLocation, setGettingLocation] = useState(false);

  const updateProfile = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update profile");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    },
  });

  const verifyPhoto = useMutation({
    mutationFn: async (selfieImageUrl: string) => {
      const response = await fetch("/api/verify/photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ selfieImageUrl }),
      });
      if (!response.ok) throw new Error("Failed to verify photo");
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Photo Verified!",
        description: `Your trust score is now ${data.trustScore}`,
      });
      completeOnboarding();
    },
    onError: () => {
      toast({
        title: "Verification Failed",
        description: "Please try again.",
        variant: "destructive",
      });
    },
  });

  const getLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: "Geolocation not supported",
        description: "Your browser doesn't support geolocation.",
        variant: "destructive",
      });
      return;
    }

    setGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData({
          ...formData,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setGettingLocation(false);
        toast({
          title: "Location set",
          description: "Your location has been captured.",
        });
      },
      (error) => {
        setGettingLocation(false);
        toast({
          title: "Location error",
          description: "Could not get your location. Please enable location services.",
          variant: "destructive",
        });
      }
    );
  };

  const handleProfileNext = () => {
    if (formData.age < 21) {
      toast({
        title: "Age Requirement",
        description: "You must be at least 21 to use ASSAPP.",
        variant: "destructive",
      });
      return;
    }
    setStep("location");
  };

  const handleLocationNext = async () => {
    if (formData.latitude == null || formData.longitude == null) {
      toast({
        title: "Location required",
        description: "Please enable location to find matches near you.",
        variant: "destructive",
      });
      return;
    }
    
    await updateProfile.mutateAsync(formData);
    setStep("verify");
  };

  const handleSelfieCapture = (imageDataUrl: string) => {
    verifyPhoto.mutate(imageDataUrl);
  };

  const skipVerification = () => {
    completeOnboarding();
  };

  const completeOnboarding = () => {
    toast({
      title: "Welcome to ASSAPP!",
      description: "Your profile is ready.",
    });
    setLocation("/app");
  };

  const steps: Step[] = ["profile", "location", "verify"];
  const currentStepIndex = steps.indexOf(step);

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Card className="bg-black/40 backdrop-blur-2xl border-white/5 shadow-[0_0_50px_-12px_rgba(var(--primary),0.2)]">
          <CardHeader className="pt-8">
            <CardTitle className="text-4xl font-display font-black tracking-tighter text-center uppercase italic">
              Welcome to <span className="text-primary drop-shadow-[0_0_10px_rgba(var(--primary),0.5)]">ASSAPP</span>
            </CardTitle>
            <div className="flex justify-center gap-1.5 mt-6">
              {steps.map((s, i) => (
                <div
                  key={s}
                  className={`h-1.5 w-10 rounded-full transition-all duration-500 ${
                    i <= currentStepIndex 
                      ? "bg-primary shadow-[0_0_8px_rgba(var(--primary),0.6)]" 
                      : "bg-white/10"
                  }`}
                />
              ))}
            </div>
          </CardHeader>
          <CardContent>
            <AnimatePresence mode="wait">
              {step === "profile" && (
                <motion.div
                  key="profile"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <p className="text-center text-gray-400">
                    Let's set up your profile
                  </p>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Your Age: <span className="text-primary font-bold">{formData.age}</span>
                    </label>
                    <Slider
                      value={[formData.age]}
                      onValueChange={(value) => setFormData({ ...formData, age: value[0] })}
                      min={21}
                      max={99}
                      step={1}
                      data-testid="slider-age"
                    />
                    <p className="text-xs text-gray-500 mt-1">Must be 21+</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Bio
                    </label>
                    <Textarea
                      placeholder="Tell people about yourself..."
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      className="bg-black/50 border-white/10"
                      rows={4}
                      data-testid="input-bio"
                    />
                  </div>

                  <Button
                    onClick={handleProfileNext}
                    className="w-full bg-primary hover:bg-primary/80 font-heading font-bold text-lg py-6"
                    data-testid="button-next-profile"
                  >
                    Next
                    <ChevronRight className="ml-2 w-5 h-5" />
                  </Button>
                </motion.div>
              )}

              {step === "location" && (
                <motion.div
                  key="location"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <p className="text-center text-gray-400">
                    Enable location to find matches nearby
                  </p>
                  
                  <div className="flex flex-col items-center py-8">
                    <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center mb-6">
                      <MapPin className="w-12 h-12 text-primary" />
                    </div>
                    
                    <Button
                      onClick={getLocation}
                      disabled={gettingLocation || (formData.latitude != null && formData.longitude != null)}
                      className="w-full max-w-xs"
                      variant={formData.latitude != null && formData.longitude != null ? "default" : "outline"}
                      data-testid="button-get-location"
                    >
                      {gettingLocation ? (
                        <>
                          <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                          Getting Location...
                        </>
                      ) : formData.latitude != null && formData.longitude != null ? (
                        <>
                          <MapPin className="mr-2 w-4 h-4 text-green-500" />
                          Location Set
                        </>
                      ) : (
                        <>
                          <MapPin className="mr-2 w-4 h-4" />
                          Enable Location
                        </>
                      )}
                    </Button>
                    <p className="text-xs text-gray-500 mt-4 text-center">
                      Your exact location is never shared with others.
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      onClick={() => setStep("profile")}
                      variant="ghost"
                      className="flex-1"
                      data-testid="button-back-location"
                    >
                      <ChevronLeft className="mr-2 w-4 h-4" />
                      Back
                    </Button>
                    <Button
                      onClick={handleLocationNext}
                      className="flex-1 bg-primary hover:bg-primary/80"
                      disabled={updateProfile.isPending || formData.latitude == null}
                      data-testid="button-next-location"
                    >
                      {updateProfile.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          Next
                          <ChevronRight className="ml-2 w-4 h-4" />
                        </>
                      )}
                    </Button>
                  </div>
                </motion.div>
              )}

              {step === "verify" && (
                <motion.div
                  key="verify"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Shield className="w-5 h-5 text-primary" />
                    <span className="text-sm text-gray-400">Optional verification</span>
                  </div>
                  
                  <SelfieCapture
                    onCapture={handleSelfieCapture}
                    onSkip={skipVerification}
                    isSubmitting={verifyPhoto.isPending}
                  />
                  
                  <div className="flex gap-3 mt-4">
                    <Button
                      onClick={() => setStep("location")}
                      variant="ghost"
                      className="flex-1"
                      disabled={verifyPhoto.isPending}
                      data-testid="button-back-verify"
                    >
                      <ChevronLeft className="mr-2 w-4 h-4" />
                      Back
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
