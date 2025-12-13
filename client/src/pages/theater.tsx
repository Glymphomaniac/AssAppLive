import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { ChevronLeft, Plus, Play, Users, Lock, Video, Music, Flame, Tv } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import type { TheaterRoom } from "@shared/schema";

const categoryIcons: Record<string, React.ReactNode> = {
  general: <Tv className="w-5 h-5" />,
  movies: <Video className="w-5 h-5" />,
  music: <Music className="w-5 h-5" />,
  live: <Play className="w-5 h-5" />,
  adult: <Flame className="w-5 h-5" />,
};

const categoryColors: Record<string, string> = {
  general: "from-gray-500 to-gray-600",
  movies: "from-blue-500 to-indigo-600",
  music: "from-pink-500 to-purple-600",
  live: "from-red-500 to-orange-600",
  adult: "from-purple-600 to-pink-600",
};

export default function Theater() {
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newRoom, setNewRoom] = useState({
    name: "",
    description: "",
    category: "general",
    videoUrl: "",
    videoTitle: "",
    isPrivate: false,
  });

  const { data: rooms = [], isLoading } = useQuery<TheaterRoom[]>({
    queryKey: ["/api/theater/rooms"],
  });

  const createRoomMutation = useMutation({
    mutationFn: async (roomData: typeof newRoom) => {
      return apiRequest("POST", "/api/theater/rooms", roomData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/theater/rooms"] });
      setIsCreateOpen(false);
      setNewRoom({ name: "", description: "", category: "general", videoUrl: "", videoTitle: "", isPrivate: false });
    },
  });

  const handleCreateRoom = () => {
    if (newRoom.name.trim()) {
      createRoomMutation.mutate(newRoom);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="fixed inset-0 bg-gradient-to-b from-purple-900/10 via-black to-black pointer-events-none" />

      <header className="relative z-20 flex items-center justify-between p-4 md:p-6 border-b border-white/5 backdrop-blur-md bg-black/50 sticky top-0">
        <Link href="/app">
          <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white" data-testid="button-back">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
        </Link>
        <div className="flex items-center gap-2">
          <Tv className="w-5 h-5 text-purple-400" />
          <span className="font-display font-bold text-xl tracking-tighter">THEATER</span>
        </div>
        {isAuthenticated && (
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="border-purple-500/50 text-purple-400 hover:bg-purple-500/10" data-testid="button-create-room">
                <Plus className="w-4 h-4 mr-1" />
                Create Room
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-black/95 border-white/10">
              <DialogHeader>
                <DialogTitle className="font-display text-xl">Create Theater Room</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>Room Name</Label>
                  <Input
                    value={newRoom.name}
                    onChange={(e) => setNewRoom({ ...newRoom, name: e.target.value })}
                    placeholder="My Chill Room"
                    className="bg-white/5 border-white/10"
                    data-testid="input-room-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={newRoom.description}
                    onChange={(e) => setNewRoom({ ...newRoom, description: e.target.value })}
                    placeholder="What's this room about?"
                    className="bg-white/5 border-white/10"
                    data-testid="input-room-description"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={newRoom.category} onValueChange={(v) => setNewRoom({ ...newRoom, category: v })}>
                    <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">General</SelectItem>
                      <SelectItem value="movies">Movies</SelectItem>
                      <SelectItem value="music">Music</SelectItem>
                      <SelectItem value="live">Live</SelectItem>
                      <SelectItem value="adult">Adult (18+)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Video URL (YouTube, Vimeo, etc.)</Label>
                  <Input
                    value={newRoom.videoUrl}
                    onChange={(e) => setNewRoom({ ...newRoom, videoUrl: e.target.value })}
                    placeholder="https://youtube.com/watch?v=..."
                    className="bg-white/5 border-white/10"
                    data-testid="input-video-url"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Video Title</Label>
                  <Input
                    value={newRoom.videoTitle}
                    onChange={(e) => setNewRoom({ ...newRoom, videoTitle: e.target.value })}
                    placeholder="What are we watching?"
                    className="bg-white/5 border-white/10"
                    data-testid="input-video-title"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Private Room</Label>
                  <Switch
                    checked={newRoom.isPrivate}
                    onCheckedChange={(v) => setNewRoom({ ...newRoom, isPrivate: v })}
                    data-testid="switch-private"
                  />
                </div>
                <Button
                  onClick={handleCreateRoom}
                  disabled={!newRoom.name.trim() || createRoomMutation.isPending}
                  className="w-full bg-purple-600 hover:bg-purple-700"
                  data-testid="button-submit-room"
                >
                  {createRoomMutation.isPending ? "Creating..." : "Create Room"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
        {!isAuthenticated && <div className="w-20" />}
      </header>

      <main className="relative z-10 container mx-auto px-4 py-8 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8 space-y-2"
        >
          <h1 className="text-3xl md:text-5xl font-display font-black uppercase tracking-tighter">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">Community Theater</span>
          </h1>
          <p className="text-gray-400 max-w-lg mx-auto">
            Watch together. Chat together. Chill together.
          </p>
        </motion.div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : rooms.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <Tv className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No rooms yet</p>
            {isAuthenticated && (
              <p className="text-gray-600 text-sm mt-2">Be the first to create one!</p>
            )}
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rooms.map((room, index) => (
              <motion.div
                key={room.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link href={`/theater/${room.id}`}>
                  <Card
                    className="bg-card/30 border-white/5 hover:border-purple-500/50 transition-all cursor-pointer group overflow-hidden"
                    data-testid={`card-room-${room.id}`}
                  >
                    <div className={cn("h-24 bg-gradient-to-br flex items-center justify-center relative", categoryColors[room.category || "general"])}>
                      <div className="text-white/80 transform group-hover:scale-110 transition-transform">
                        {categoryIcons[room.category || "general"]}
                      </div>
                      {room.isLive && (
                        <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                          LIVE
                        </div>
                      )}
                      {room.isPrivate && (
                        <div className="absolute top-2 left-2">
                          <Lock className="w-4 h-4 text-white/70" />
                        </div>
                      )}
                    </div>
                    <CardContent className="p-4 space-y-2">
                      <h3 className="font-display font-bold text-lg truncate group-hover:text-purple-400 transition-colors" data-testid={`text-room-name-${room.id}`}>
                        {room.name}
                      </h3>
                      {room.videoTitle && (
                        <p className="text-sm text-gray-400 truncate flex items-center gap-1">
                          <Play className="w-3 h-3" />
                          {room.videoTitle}
                        </p>
                      )}
                      {room.description && (
                        <p className="text-sm text-gray-500 line-clamp-2">{room.description}</p>
                      )}
                      <div className="flex items-center justify-between pt-2 text-xs text-gray-500">
                        <span className="capitalize">{room.category}</span>
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {room.maxUsers} max
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
