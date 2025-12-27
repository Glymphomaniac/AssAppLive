import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { 
  ArrowLeft, 
  Camera, 
  Edit2, 
  Save, 
  X, 
  Star, 
  Shield, 
  Flame,
  Trophy,
  Plus,
  Trash2
} from "lucide-react";

interface ProfilePhoto {
  id: number;
  imageUrl: string;
  isMain: boolean;
  sortOrder: number;
}

interface Achievement {
  id: number;
  achievementType: string;
  unlockedAt: string;
}

export default function Profile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState(user?.bio || "");
  const [newPhotoUrl, setNewPhotoUrl] = useState("");

  const { data: profileData, isLoading } = useQuery({
    queryKey: ["/api/profile/full"],
    queryFn: async () => {
      const res = await fetch("/api/profile/full", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch profile");
      return res.json();
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (updates: { bio?: string }) => {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error("Failed to update profile");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile/full"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setIsEditing(false);
      toast({ title: "Profile updated!" });
    },
  });

  const addPhotoMutation = useMutation({
    mutationFn: async (imageUrl: string) => {
      const res = await fetch("/api/profile/photos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ imageUrl }),
      });
      if (!res.ok) throw new Error("Failed to add photo");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile/full"] });
      setNewPhotoUrl("");
      toast({ title: "Photo added!" });
    },
  });

  const deletePhotoMutation = useMutation({
    mutationFn: async (photoId: number) => {
      const res = await fetch(`/api/profile/photos/${photoId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete photo");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile/full"] });
      toast({ title: "Photo removed" });
    },
  });

  const setMainPhotoMutation = useMutation({
    mutationFn: async (photoId: number) => {
      const res = await fetch(`/api/profile/photos/${photoId}/main`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to set main photo");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile/full"] });
      toast({ title: "Main photo updated!" });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  const photos: ProfilePhoto[] = profileData?.photos || [];
  const achievements: Achievement[] = profileData?.achievements || [];
  const voteScore = profileData?.voteScore || 0;
  const trustScore = user?.trustScore || 0;
  const trustTier = user?.trustTier || "basic";

  const getTrustBadgeColor = () => {
    if (trustTier === "gold") return "text-yellow-500";
    if (trustTier === "verified") return "text-green-500";
    return "text-gray-500";
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="sticky top-0 z-20 bg-black/80 backdrop-blur-lg border-b border-white/5 p-4">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <Link href="/radar">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-xl font-display font-bold">My Profile</h1>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsEditing(!isEditing)}
            data-testid="button-edit"
          >
            {isEditing ? <X className="w-5 h-5" /> : <Edit2 className="w-5 h-5" />}
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-lg space-y-6">
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <Avatar className="w-24 h-24 mx-auto border-2 border-primary mb-4">
            <AvatarImage src={user?.profileImageUrl || user?.selfieImageUrl || undefined} />
            <AvatarFallback>{user?.firstName?.[0] || "?"}</AvatarFallback>
          </Avatar>
          
          <h2 className="text-2xl font-display font-bold" data-testid="text-username">
            {user?.firstName || "Anonymous"}, {user?.age || "?"}
          </h2>
          
          <div className="flex items-center justify-center gap-2 mt-2">
            <Badge variant="outline" className={getTrustBadgeColor()}>
              <Shield className="w-3 h-3 mr-1" />
              {trustTier.toUpperCase()} ({trustScore})
            </Badge>
            {user?.photoVerified && (
              <Badge variant="outline" className="border-green-500 text-green-500">
                Verified
              </Badge>
            )}
          </div>
        </motion.div>

        {/* Reputation Stats */}
        <Card className="bg-white/5 border-white/10">
          <CardContent className="p-4">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-500" />
              Reputation
            </h3>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-primary" data-testid="text-trust-score">
                  {trustScore}
                </div>
                <div className="text-xs text-gray-400">Trust Score</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-500" data-testid="text-vote-score">
                  {voteScore.toFixed(1)}
                </div>
                <div className="text-xs text-gray-400">Vote Score</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-500" data-testid="text-achievements">
                  {achievements.length}
                </div>
                <div className="text-xs text-gray-400">Achievements</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bio */}
        <Card className="bg-white/5 border-white/10">
          <CardContent className="p-4">
            <h3 className="text-lg font-bold mb-3">About Me</h3>
            {isEditing ? (
              <div className="space-y-3">
                <Textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell people about yourself..."
                  className="bg-white/5 border-white/20"
                  rows={3}
                  data-testid="input-bio"
                />
                <Button
                  onClick={() => updateProfileMutation.mutate({ bio })}
                  disabled={updateProfileMutation.isPending}
                  className="w-full"
                  data-testid="button-save-bio"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save Bio
                </Button>
              </div>
            ) : (
              <p className="text-gray-300" data-testid="text-bio">
                {user?.bio || "No bio yet. Tap edit to add one!"}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Photos */}
        <Card className="bg-white/5 border-white/10">
          <CardContent className="p-4">
            <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
              <Camera className="w-5 h-5" />
              Photos ({photos.length})
            </h3>
            
            <div className="grid grid-cols-3 gap-2 mb-4">
              {photos.map((photo) => (
                <div key={photo.id} className="relative aspect-square group">
                  <img
                    src={photo.imageUrl}
                    alt="Profile"
                    className={`w-full h-full object-cover rounded-lg ${
                      photo.isMain ? "ring-2 ring-primary" : ""
                    }`}
                    data-testid={`img-photo-${photo.id}`}
                  />
                  {isEditing && (
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 rounded-lg">
                      {!photo.isMain && (
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8"
                          onClick={() => setMainPhotoMutation.mutate(photo.id)}
                          data-testid={`button-set-main-${photo.id}`}
                        >
                          <Star className="w-4 h-4" />
                        </Button>
                      )}
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-red-500"
                        onClick={() => deletePhotoMutation.mutate(photo.id)}
                        data-testid={`button-delete-photo-${photo.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                  {photo.isMain && (
                    <div className="absolute top-1 left-1 bg-primary rounded-full p-1">
                      <Star className="w-3 h-3" />
                    </div>
                  )}
                </div>
              ))}
            </div>

            {isEditing && (
              <div className="flex gap-2">
                <Input
                  value={newPhotoUrl}
                  onChange={(e) => setNewPhotoUrl(e.target.value)}
                  placeholder="Paste image URL..."
                  className="bg-white/5 border-white/20"
                  data-testid="input-photo-url"
                />
                <Button
                  onClick={() => newPhotoUrl && addPhotoMutation.mutate(newPhotoUrl)}
                  disabled={!newPhotoUrl || addPhotoMutation.isPending}
                  data-testid="button-add-photo"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Achievements */}
        {achievements.length > 0 && (
          <Card className="bg-white/5 border-white/10">
            <CardContent className="p-4">
              <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-500" />
                Achievements
              </h3>
              <div className="flex flex-wrap gap-2">
                {achievements.map((achievement) => (
                  <Badge
                    key={achievement.id}
                    variant="outline"
                    className="border-yellow-500/50 text-yellow-500"
                    data-testid={`badge-achievement-${achievement.id}`}
                  >
                    {achievement.achievementType.replace(/_/g, " ")}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
