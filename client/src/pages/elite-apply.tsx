import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { ArrowLeft, Gem, Clock, CheckCircle, XCircle, Loader2, Camera, Scan, Star, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import darkstarLogo from "@/assets/darkstar-logo.jpeg";

function DarkStarScanner({ 
  photoUrl, 
  onScanComplete,
  scanScore 
}: { 
  photoUrl: string; 
  onScanComplete: () => void;
  scanScore?: number;
}) {
  const [scanning, setScanning] = useState(true);
  const [progress, setProgress] = useState(0);

  useState(() => {
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          setScanning(false);
          setTimeout(onScanComplete, 1000);
          return 100;
        }
        return p + 2;
      });
    }, 50);
    return () => clearInterval(interval);
  });

  return (
    <div className="relative">
      <div className="relative w-64 h-64 mx-auto rounded-full overflow-hidden border-4 border-purple-500/50">
        <img 
          src={photoUrl} 
          alt="DarkStar submission" 
          className="w-full h-full object-cover"
        />
        {scanning && (
          <motion.div
            className="absolute inset-0 bg-gradient-to-b from-purple-500/0 via-purple-500/40 to-purple-500/0"
            animate={{ y: ["-100%", "100%"] }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          />
        )}
        <div 
          className="absolute inset-0 rounded-full"
          style={{
            boxShadow: scanning 
              ? "inset 0 0 30px rgba(155, 48, 255, 0.6)" 
              : "inset 0 0 30px rgba(34, 197, 94, 0.6)"
          }}
        />
      </div>

      <div className="mt-6 text-center">
        {scanning ? (
          <>
            <div className="flex items-center justify-center gap-2 mb-2">
              <Scan className="w-5 h-5 text-purple-400 animate-pulse" />
              <span className="text-purple-300 font-semibold">DarkStar Scanner Active</span>
            </div>
            <div className="w-48 mx-auto h-2 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-sm text-white/50 mt-2">Analyzing your DarkStar...</p>
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className="flex items-center justify-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-green-400" />
              <span className="text-green-300 font-semibold">Scan Complete!</span>
            </div>
            {scanScore && (
              <div className="flex items-center justify-center gap-1">
                <span className="text-3xl font-bold text-white">{scanScore}</span>
                <span className="text-white/50">/100</span>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default function EliteApply() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [scanResult, setScanResult] = useState<{ scanScore: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraActive, setCameraActive] = useState(false);

  const { data: eligibility, isLoading: checkingEligibility } = useQuery<{ canApply: boolean; canReapplyAt?: string }>({
    queryKey: ["/api/elite/can-apply"],
  });

  const { data: application, isLoading: loadingStatus } = useQuery<{ status?: string; scanScore?: number }>({
    queryKey: ["/api/elite/status"],
  });

  const applyMutation = useMutation({
    mutationFn: async (darkstarPhotoUrl: string) => {
      const response = await apiRequest("POST", "/api/elite/apply", {
        darkstarPhotoUrl,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setScanResult({ scanScore: data.scanScore || 85 });
      queryClient.invalidateQueries({ queryKey: ["/api/elite/status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/elite/can-apply"] });
    },
    onError: (error: any) => {
      setShowScanner(false);
      toast({
        title: "Failed to Submit",
        description: error.message || "Please try again later.",
        variant: "destructive",
      });
    },
  });

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "environment" } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
      }
    } catch (err) {
      toast({
        title: "Camera Access Denied",
        description: "Please allow camera access to capture your DarkStar.",
        variant: "destructive",
      });
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
        setCapturedPhoto(dataUrl);
        stopCamera();
      }
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setCapturedPhoto(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = () => {
    if (capturedPhoto) {
      setShowScanner(true);
      applyMutation.mutate(capturedPhoto);
    }
  };

  const handleScanComplete = () => {
    setShowScanner(false);
    setShowApplyForm(false);
    queryClient.invalidateQueries({ queryKey: ["/api/elite/status"] });
    queryClient.invalidateQueries({ queryKey: ["/api/elite/can-apply"] });
    queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
  };

  const formatTimeRemaining = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = date.getTime() - now.getTime();
    
    if (diff <= 0) return "Now";
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const isLoading = checkingEligibility || loadingStatus;

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="sticky top-0 z-50 bg-black/90 backdrop-blur-sm border-b border-white/5">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/tiers">
            <Button variant="ghost" size="icon" className="text-white/70 hover:text-white">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <img src={darkstarLogo} alt="DarkStar" className="w-6 h-6 object-contain" />
            <h1 className="text-lg font-bold">DarkStarVerified™</h1>
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-8">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          className="hidden"
        />

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
          </div>
        ) : showScanner && capturedPhoto ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-8"
          >
            <DarkStarScanner 
              photoUrl={capturedPhoto}
              onScanComplete={handleScanComplete}
              scanScore={scanResult?.scanScore}
            />
          </motion.div>
        ) : application?.status === "approved" ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-12"
          >
            <div 
              className="w-32 h-32 mx-auto mb-6"
              style={{ 
                filter: "drop-shadow(0 0 20px rgba(155, 48, 255, 0.6))"
              }}
            >
              <img src={darkstarLogo} alt="DarkStarVerified" className="w-full h-full object-contain" />
            </div>
            <h2 className="text-2xl font-bold mb-2">DarkStarVerified™</h2>
            <p className="text-white/70 mb-2">
              Welcome to the Elite. Your DarkStar has been verified.
            </p>
            {application.scanScore && (
              <p className="text-purple-300 text-sm mb-6">
                Scan Score: {application.scanScore}/100
              </p>
            )}
            <Button
              onClick={() => navigate("/app")}
              className="bg-purple-600 hover:bg-purple-700"
              data-testid="button-enter-elite"
            >
              Enter the Party
            </Button>
          </motion.div>
        ) : application?.status === "pending" ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <div 
              className="w-28 h-28 mx-auto mb-6"
              style={{ filter: "drop-shadow(0 0 15px rgba(155, 48, 255, 0.4))" }}
            >
              <img src={darkstarLogo} alt="DarkStar" className="w-full h-full object-contain" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Scan Complete</h2>
            <p className="text-white/70 mb-4">
              Your DarkStar has been scanned and is awaiting final approval.
            </p>
            {application.scanScore && (
              <div className="bg-white/5 rounded-lg p-4 inline-block mb-4">
                <p className="text-sm text-white/50 mb-1">Scanner Score</p>
                <p className="text-2xl font-bold text-purple-300">{application.scanScore}/100</p>
              </div>
            )}
            <div className="flex items-center justify-center gap-2 text-yellow-400">
              <Clock className="w-5 h-5" />
              <span className="text-sm">Awaiting human review</span>
            </div>
          </motion.div>
        ) : application?.status === "rejected" && !showApplyForm ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-red-500/20 flex items-center justify-center">
              <XCircle className="w-12 h-12 text-red-400" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Not Verified</h2>
            <p className="text-white/70 mb-4">
              Your DarkStar didn't pass verification. Try again with a better shot.
            </p>
            {!eligibility?.canApply && eligibility?.canReapplyAt && (
              <p className="text-sm text-white/50 mb-6">
                You can reapply in: {formatTimeRemaining(eligibility.canReapplyAt)}
              </p>
            )}
            {eligibility?.canApply && (
              <Button
                onClick={() => {
                  setCapturedPhoto(null);
                  setShowApplyForm(true);
                }}
                className="bg-purple-600 hover:bg-purple-700"
                data-testid="button-reapply"
              >
                Try Again
              </Button>
            )}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="text-center">
              <div 
                className="w-28 h-28 mx-auto mb-4"
                style={{ 
                  filter: "drop-shadow(0 0 15px rgba(155, 48, 255, 0.5))"
                }}
              >
                <img src={darkstarLogo} alt="DarkStar" className="w-full h-full object-contain" />
              </div>
              <h2 className="text-2xl font-bold mb-2">DarkStar Verification</h2>
              <p className="text-white/70">
                Submit your DarkStar for our proprietary scanner to become DarkStarVerified™.
              </p>
            </div>

            <div className="bg-white/5 rounded-xl p-4 space-y-3">
              <h3 className="font-semibold text-purple-300">Premium Elite Access:</h3>
              <ul className="space-y-2 text-sm text-white/80">
                <li className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-purple-400" />
                  Unlimited video + live feeds
                </li>
                <li className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-purple-400" />
                  VIP placement in all features
                </li>
                <li className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-purple-400" />
                  Exclusive Pool Party access
                </li>
                <li className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-purple-400" />
                  AssRadar™ • BootyRoulette™ • MoodMatch™
                </li>
              </ul>
            </div>

            {cameraActive ? (
              <div className="space-y-4">
                <div className="relative w-64 h-64 mx-auto rounded-2xl overflow-hidden border-2 border-purple-500/50">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover"
                  />
                  <div 
                    className="absolute inset-0 rounded-2xl pointer-events-none"
                    style={{ boxShadow: "inset 0 0 20px rgba(155, 48, 255, 0.4)" }}
                  />
                </div>
                <div className="flex gap-3 justify-center">
                  <Button
                    onClick={stopCamera}
                    variant="outline"
                    className="border-white/20"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={capturePhoto}
                    className="bg-purple-600 hover:bg-purple-700"
                    data-testid="button-capture"
                  >
                    <Camera className="w-4 h-4 mr-2" />
                    Capture
                  </Button>
                </div>
              </div>
            ) : capturedPhoto ? (
              <div className="space-y-4">
                <div className="relative w-64 h-64 mx-auto rounded-2xl overflow-hidden border-2 border-purple-500/50">
                  <img
                    src={capturedPhoto}
                    alt="Captured DarkStar"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex gap-3 justify-center">
                  <Button
                    onClick={() => setCapturedPhoto(null)}
                    variant="outline"
                    className="border-white/20"
                  >
                    Retake
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={applyMutation.isPending}
                    className="bg-purple-600 hover:bg-purple-700"
                    data-testid="button-submit-scan"
                  >
                    {applyMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Scan className="w-4 h-4 mr-2" />
                        Scan DarkStar
                      </>
                    )}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div 
                  className="w-64 h-64 mx-auto rounded-2xl border-2 border-dashed border-purple-500/30 flex flex-col items-center justify-center gap-4 bg-white/5"
                >
                  <Camera className="w-12 h-12 text-purple-400/50" />
                  <p className="text-sm text-white/50 text-center px-4">
                    Capture or upload your DarkStar photo
                  </p>
                </div>
                <div className="flex gap-3 justify-center">
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    variant="outline"
                    className="border-white/20"
                    data-testid="button-upload"
                  >
                    Upload Photo
                  </Button>
                  <Button
                    onClick={startCamera}
                    className="bg-purple-600 hover:bg-purple-700"
                    data-testid="button-camera"
                  >
                    <Camera className="w-4 h-4 mr-2" />
                    Use Camera
                  </Button>
                </div>
              </div>
            )}

            <p className="text-xs text-center text-white/40">
              Your submission will be analyzed by our proprietary DarkStar scanner,
              then reviewed by a human for final approval. Rejections require a 72-hour wait before reapplying.
            </p>
          </motion.div>
        )}
      </main>
    </div>
  );
}
