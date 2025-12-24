import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Camera, RotateCcw, Check, X, Loader2 } from "lucide-react";

interface SelfieCaptureProps {
  onCapture: (imageDataUrl: string) => void;
  onSkip?: () => void;
  isSubmitting?: boolean;
}

export function SelfieCapture({ onCapture, onSkip, isSubmitting }: SelfieCaptureProps) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = useCallback(async () => {
    try {
      setError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: "user",
          width: { ideal: 640 },
          height: { ideal: 640 },
        }
      });
      setStream(mediaStream);
      setIsCameraOn(true);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      setError("Camera access denied. Please allow camera access to verify your photo.");
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsCameraOn(false);
  }, [stream]);

  const capturePhoto = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0);
        const imageDataUrl = canvas.toDataURL("image/jpeg", 0.8);
        setCapturedImage(imageDataUrl);
        stopCamera();
      }
    }
  }, [stopCamera]);

  const retake = useCallback(() => {
    setCapturedImage(null);
    startCamera();
  }, [startCamera]);

  const confirmPhoto = useCallback(() => {
    if (capturedImage) {
      onCapture(capturedImage);
    }
  }, [capturedImage, onCapture]);

  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <h3 className="text-lg font-bold text-white">Photo Verification</h3>
        <p className="text-sm text-gray-400">
          Take a selfie to verify you're a real person. This earns you a verified badge.
        </p>
      </div>

      <div className="relative aspect-square max-w-xs mx-auto overflow-hidden rounded-2xl bg-black/50 border border-white/10">
        <AnimatePresence mode="wait">
          {!isCameraOn && !capturedImage && (
            <motion.div
              key="start"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center"
            >
              <div className="w-32 h-32 rounded-full border-2 border-dashed border-white/30 flex items-center justify-center mb-4">
                <Camera className="w-12 h-12 text-gray-500" />
              </div>
              <Button
                onClick={startCamera}
                className="bg-primary hover:bg-primary/80"
                data-testid="button-start-camera"
              >
                <Camera className="w-4 h-4 mr-2" />
                Start Camera
              </Button>
            </motion.div>
          )}

          {isCameraOn && !capturedImage && (
            <motion.div
              key="camera"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0"
            >
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
                style={{ transform: "scaleX(-1)" }}
              />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-48 h-48 border-2 border-primary/50 rounded-full" />
              </div>
              <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4">
                <Button
                  onClick={() => { stopCamera(); setIsCameraOn(false); }}
                  variant="outline"
                  size="icon"
                  className="rounded-full bg-black/50 border-white/20"
                  data-testid="button-cancel-camera"
                >
                  <X className="w-5 h-5" />
                </Button>
                <Button
                  onClick={capturePhoto}
                  size="icon"
                  className="w-16 h-16 rounded-full bg-primary hover:bg-primary/80"
                  data-testid="button-capture-photo"
                >
                  <Camera className="w-8 h-8" />
                </Button>
              </div>
            </motion.div>
          )}

          {capturedImage && (
            <motion.div
              key="preview"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0"
            >
              <img
                src={capturedImage}
                alt="Captured selfie"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4">
                <Button
                  onClick={retake}
                  variant="outline"
                  className="rounded-full bg-black/50 border-white/20"
                  data-testid="button-retake-photo"
                  disabled={isSubmitting}
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Retake
                </Button>
                <Button
                  onClick={confirmPhoto}
                  className="rounded-full bg-green-600 hover:bg-green-700"
                  data-testid="button-confirm-photo"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4 mr-2" />
                  )}
                  Confirm
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <canvas ref={canvasRef} className="hidden" />
      </div>

      {error && (
        <p className="text-red-400 text-sm text-center">{error}</p>
      )}

      {onSkip && (
        <Button
          onClick={onSkip}
          variant="ghost"
          className="w-full text-gray-400 hover:text-white"
          data-testid="button-skip-verification"
        >
          Skip for now
        </Button>
      )}
    </div>
  );
}
