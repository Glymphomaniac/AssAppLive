import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Loader2, MapPin, Upload } from "lucide-react";

export default function Onboarding() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    age: 21,
    bio: "",
    photoUrl: "" as string | null,
    latitude: null as number | null,
    longitude: null as number | null,
  });
  
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [gettingLocation, setGettingLocation] = useState(false);

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file",
        description: "Please select an image file",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select an image smaller than 5MB",
        variant: "destructive",
      });
      return;
    }

    setUploadingPhoto(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setPhotoPreview(dataUrl);
      setFormData({ ...formData, photoUrl: dataUrl });
      setUploadingPhoto(false);
    };
    reader.readAsDataURL(file);
  };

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
      toast({
        title: "Profile Updated",
        description: "Welcome to ASSAPP!",
      });
      setLocation("/app");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: "Geolocation not supported",
        description: "Using default location. You can update this later.",
      });
      setFormData({
        ...formData,
        latitude: 40.7128,
        longitude: -74.0060,
      });
      return;
    }

    setGettingLocation(true);
    
    const timeoutId = setTimeout(() => {
      setGettingLocation(false);
      toast({
        title: "Location timeout",
        description: "Using default location. You can update this later in settings.",
      });
      setFormData({
        ...formData,
        latitude: 40.7128,
        longitude: -74.0060,
      });
    }, 10000);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        clearTimeout(timeoutId);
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
        clearTimeout(timeoutId);
        setGettingLocation(false);
        toast({
          title: "Location unavailable",
          description: "Using default location. You can update this later.",
        });
        setFormData({
          ...formData,
          latitude: 40.7128,
          longitude: -74.0060,
        });
      },
      { timeout: 10000, enableHighAccuracy: false }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.latitude || !formData.longitude) {
      toast({
        title: "Location required",
        description: "Please enable location to find matches near you.",
        variant: "destructive",
      });
      return;
    }

    updateProfile.mutate(formData);
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Card className="bg-card/80 backdrop-blur-xl border-white/10">
          <CardHeader>
            <CardTitle className="text-3xl font-display text-center">
              Welcome to <span className="text-primary">ASSAPP</span>
            </CardTitle>
            <p className="text-center text-gray-400 mt-2">
              Let's set up your profile
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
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
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Profile Photo
                </label>
                {photoPreview && (
                  <div className="mb-4 relative w-32 h-32 rounded-lg overflow-hidden border border-white/10">
                    <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                  data-testid="input-photo"
                />
                <Button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingPhoto}
                  variant="outline"
                  className="w-full"
                  data-testid="button-upload-photo"
                >
                  {uploadingPhoto ? (
                    <>
                      <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="mr-2 w-4 h-4" />
                      {photoPreview ? "Change Photo" : "Upload Photo"}
                    </>
                  )}
                </Button>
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

              <div>
                <label className="block text-sm font-medium mb-2">
                  Location
                </label>
                <Button
                  type="button"
                  onClick={getLocation}
                  disabled={gettingLocation || (!!formData.latitude && !!formData.longitude)}
                  className="w-full"
                  variant={formData.latitude && formData.longitude ? "default" : "outline"}
                  data-testid="button-get-location"
                >
                  {gettingLocation ? (
                    <>
                      <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                      Getting Location...
                    </>
                  ) : formData.latitude && formData.longitude ? (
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
                <p className="text-xs text-gray-500 mt-2">
                  We use your location to find matches nearby. Your exact location is never shown.
                </p>
              </div>

              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/80 font-heading font-bold text-lg py-6"
                disabled={updateProfile.isPending}
                data-testid="button-complete-onboarding"
              >
                {updateProfile.isPending ? (
                  <>
                    <Loader2 className="mr-2 w-5 h-5 animate-spin" />
                    Setting up...
                  </>
                ) : (
                  "Complete Setup"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
