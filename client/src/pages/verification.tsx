import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { ChevronLeft, Camera, Star, Clock, CheckCircle, XCircle, Sparkles, Shield, CreditCard, IdCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import { DarkStarBadge } from "@/components/darkstar-badge";

export default function DarkStarVerification() {
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();
  const [username, setUsername] = useState(user?.firstName || "");
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isStartingIdVerification, setIsStartingIdVerification] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const { data: verificationStatus } = useQuery<{
    hasRequest: boolean;
    status?: string;
    createdAt?: string;
    reviewedAt?: string;
  }>({
    queryKey: ["/api/verification/status"],
    enabled: isAuthenticated,
  });

  const submitMutation = useMutation({
    mutationFn: async (data: { username: string; imageData: string }) => {
      return apiRequest("POST", "/api/verification/request", data);
    },
    onSuccess: () => {
      setShowSuccess(true);
      queryClient.invalidateQueries({ queryKey: ["/api/verification/status"] });
    },
  });

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "environment" } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsCameraActive(true);
    } catch (error) {
      console.error("Camera access denied:", error);
      alert("Camera access is required for verification. Please enable camera permissions.");
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  }, []);

  const captureImage = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        const imageData = canvas.toDataURL("image/jpeg", 0.8);
        setCapturedImage(imageData);
        stopCamera();
      }
    }
  }, [stopCamera]);

  const handleSubmit = async () => {
    if (!username.trim() || !capturedImage) return;
    
    setIsSubmitting(true);
    try {
      await submitMutation.mutateAsync({
        username: username.trim(),
        imageData: capturedImage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetCapture = () => {
    setCapturedImage(null);
    setShowSuccess(false);
  };

  const startIdVerification = async () => {
    setIsStartingIdVerification(true);
    try {
      const response = await apiRequest("POST", "/api/stripe/identity/start");
      const data = await response.json();
      if (data.url && data.sessionId) {
        localStorage.setItem("stripeIdentitySessionId", data.sessionId);
        window.location.href = data.url;
      }
    } catch (error) {
      console.error("Failed to start ID verification:", error);
      alert("Failed to start ID verification. Please try again.");
    } finally {
      setIsStartingIdVerification(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4">
        <DarkStarBadge className="w-24 h-24 mb-6" />
        <h1 className="text-2xl font-bold mb-4">DarkStar Verification</h1>
        <p className="text-gray-400 mb-6 text-center">Sign in to become Just The Tip verified</p>
        <Link href="/">
          <Button className="bg-purple-600 hover:bg-purple-700" data-testid="button-signin-verify">
            Sign In to Continue
          </Button>
        </Link>
      </div>
    );
  }

  if (user?.tier === 3) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="text-center"
        >
          <DarkStarBadge className="w-32 h-32 mx-auto mb-6" />
          <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Just The Tip Verified
          </h1>
          <p className="text-gray-400 mb-6">You're already verified! Enjoy your 2x voting power.</p>
          <Link href="/app">
            <Button className="bg-purple-600 hover:bg-purple-700" data-testid="button-back-verified">
              Back to App
            </Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  if (verificationStatus?.hasRequest && verificationStatus?.status === 'pending') {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md"
        >
          <Clock className="w-20 h-20 text-yellow-500 mx-auto mb-6" />
          <h1 className="text-2xl font-bold mb-2">Verification Pending</h1>
          <p className="text-gray-400 mb-6">
            Your DarkStar verification is under review. This can take up to 72 hours.
            We have standards and not everyone will be accepted.
          </p>
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 mb-6">
            <p className="text-sm text-yellow-400">
              Submitted: {new Date(verificationStatus.createdAt).toLocaleDateString()}
            </p>
          </div>
          <Link href="/app">
            <Button variant="outline" className="border-white/20" data-testid="button-back-pending">
              Back to App
            </Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 1 }}
          >
            <Sparkles className="w-20 h-20 text-purple-400 mx-auto mb-6" />
          </motion.div>
          <h1 className="text-2xl font-bold mb-2">Verification Submitted!</h1>
          <p className="text-gray-400 mb-6">
            Your request has been sent to our secure verification team.
            Review can take up to 72 hours.
          </p>
          <Link href="/app">
            <Button className="bg-purple-600 hover:bg-purple-700" data-testid="button-done">
              Done
            </Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  const isAgeVerified = user?.ageVerified === true;

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="p-4 flex items-center justify-between border-b border-white/10">
        <Link href="/app">
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" data-testid="button-back">
            <ChevronLeft className="w-6 h-6" />
          </Button>
        </Link>
        <div className="flex items-center gap-2">
          <DarkStarBadge className="w-8 h-8" />
          <h1 className="text-xl font-bold">DarkStar Verification</h1>
        </div>
        <div className="w-10" />
      </header>

      <div className="p-4 max-w-md mx-auto">
        <div className="text-center mb-6">
          <Shield className="w-16 h-16 text-purple-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Become Just The Tip</h2>
          <p className="text-gray-400 text-sm">
            Complete both verification steps to unlock 2x voting power and exclusive benefits.
          </p>
        </div>

        <div className="flex items-center justify-center gap-4 mb-6">
          <div className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium",
            isAgeVerified ? "bg-green-600/20 text-green-400 border border-green-500/40" : "bg-purple-600/20 text-purple-300 border border-purple-500/40"
          )}>
            <IdCard className="w-4 h-4" />
            <span>1. ID Verify</span>
            {isAgeVerified && <CheckCircle className="w-4 h-4" />}
          </div>
          <div className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium",
            !isAgeVerified ? "bg-gray-800 text-gray-500 border border-gray-700" : "bg-purple-600/20 text-purple-300 border border-purple-500/40"
          )}>
            <Star className="w-4 h-4" />
            <span>2. DarkStar</span>
          </div>
        </div>

        {!isAgeVerified ? (
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-blue-900/30 to-purple-900/30 border border-blue-500/40 rounded-xl p-6">
              <div className="text-center">
                <IdCard className="w-16 h-16 text-blue-400 mx-auto mb-4" />
                <h3 className="text-lg font-bold mb-2">Step 1: ID Verification</h3>
                <p className="text-gray-400 text-sm mb-4">
                  ASSAPP is 21+ only. Verify your age by scanning your government-issued ID.
                  Your information is securely processed and never stored.
                </p>
                <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-3 mb-4">
                  <p className="text-xs text-blue-300">
                    We use secure identity verification to confirm you're 21 or older.
                    This is a one-time verification.
                  </p>
                </div>
                <Button
                  onClick={startIdVerification}
                  disabled={isStartingIdVerification}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 py-6"
                  data-testid="button-start-id-verification"
                >
                  {isStartingIdVerification ? (
                    <span className="flex items-center gap-2">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1 }}
                      >
                        <IdCard className="w-5 h-5" />
                      </motion.div>
                      Starting Verification...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <IdCard className="w-5 h-5" />
                      Verify Your Age (21+)
                    </span>
                  )}
                </Button>
              </div>
            </div>

            <div className="opacity-50">
              <div className="bg-gray-900/50 border border-gray-700 rounded-xl p-4">
                <h3 className="text-sm font-bold text-gray-400 mb-2 flex items-center gap-2">
                  <Star className="w-4 h-4" />
                  STEP 2: DARKSTAR VERIFICATION
                </h3>
                <p className="text-xs text-gray-500">
                  Complete ID verification first to unlock DarkStar verification.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="bg-green-900/20 border border-green-500/30 rounded-xl p-4 mb-6">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0" />
                <div>
                  <h3 className="text-sm font-bold text-green-400">Age Verified!</h3>
                  <p className="text-xs text-green-300/70">Your identity has been confirmed. Now complete Step 2.</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-900/30 to-pink-900/30 border border-purple-500/40 rounded-xl p-4 mb-6">
              <h3 className="text-sm font-bold text-purple-300 mb-2 flex items-center gap-2">
                <Star className="w-4 h-4" />
                EXCLUSIVE ACCESS DISCLAIMER
              </h3>
              <p className="text-xs text-gray-300 leading-relaxed mb-3">
                Not everyone will be able to join this exclusive community. When you submit your personal "DarkStar" pic, 
                it will be scanned by our proprietary AI scanner. You'll be approved or denied based on your submission.
              </p>
              <p className="text-xs text-gray-300 leading-relaxed mb-3">
                The DarkStar is unique, but everyone has one. If you're bold enough to make this choice legitimately, 
                you'll gain access to this awesome community. Your DarkStar will be attached to your profile on our 
                secret verification server, keeping bots and fake profiles to a minimum.
              </p>
              <div className="bg-red-900/30 border border-red-500/40 rounded-lg p-3 mt-3">
                <p className="text-xs text-red-300 font-bold mb-1">IF DENIED:</p>
                <p className="text-xs text-red-200">
                  Figure it out, decide if this is the choice for you, then submit again after 48 hours. 
                  <span className="font-bold text-red-400"> DO NOT submit same day or you will be denied indefinitely.</span>
                </p>
              </div>
            </div>

            <div className="space-y-6">
          <div>
            <Label htmlFor="username" className="text-gray-300">Username</Label>
            <Input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              className="bg-black/50 border-purple-500/30 mt-2"
              data-testid="input-username"
            />
          </div>

          <div>
            <Label className="text-gray-300 mb-2 block">DarkStar Scanner</Label>
            <div className="relative aspect-square bg-gradient-to-br from-purple-900/50 to-pink-900/50 rounded-2xl border border-purple-500/30 overflow-hidden">
              {!isCameraActive && !capturedImage && (
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <Camera className="w-16 h-16 text-purple-400 mb-4" />
                  <p className="text-sm text-gray-400 mb-4 text-center px-4">
                    Position your DarkStar in frame
                  </p>
                  <Button
                    onClick={startCamera}
                    className="bg-purple-600 hover:bg-purple-700"
                    data-testid="button-start-camera"
                  >
                    <Camera className="w-4 h-4 mr-2" />
                    Open Scanner
                  </Button>
                </div>
              )}

              {isCameraActive && (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-48 h-48 border-4 border-purple-400 rounded-full opacity-50" />
                  </div>
                  <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4">
                    <Button
                      onClick={stopCamera}
                      variant="outline"
                      className="border-white/20"
                      data-testid="button-cancel-camera"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={captureImage}
                      className="bg-purple-600 hover:bg-purple-700"
                      data-testid="button-capture"
                    >
                      <Camera className="w-4 h-4 mr-2" />
                      Capture
                    </Button>
                  </div>
                </>
              )}

              {capturedImage && (
                <>
                  <img
                    src={capturedImage}
                    alt="Captured"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                    <Button
                      onClick={resetCapture}
                      variant="outline"
                      className="border-white/20"
                      data-testid="button-retake"
                    >
                      Retake
                    </Button>
                  </div>
                </>
              )}
            </div>
            <canvas ref={canvasRef} className="hidden" />
          </div>

          <Button
            onClick={handleSubmit}
            disabled={!username.trim() || !capturedImage || isSubmitting || submitMutation.isSuccess}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 py-6"
            data-testid="button-submit-verification"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1 }}
                >
                  <Star className="w-5 h-5" />
                </motion.div>
                Submitting...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Star className="w-5 h-5" />
                Submit for Verification
              </span>
            )}
          </Button>

          <p className="text-xs text-gray-500 text-center">
            By submitting, your username will be sent to Darkstarverified@assapp.world for review.
            Verification can take up to 72 hours. We have standards.
          </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
