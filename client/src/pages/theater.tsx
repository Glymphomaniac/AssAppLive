import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { ChevronLeft, Plus, Play, Users, Lock, Video, Music, Flame, Tv, Sparkles, Radio } from "lucide-react";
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
  general: <Tv className="w-8 h-8" />,
  movies: <Video className="w-8 h-8" />,
  music: <Music className="w-8 h-8" />,
  live: <Radio className="w-8 h-8" />,
  adult: <Flame className="w-8 h-8" />,
};

const categoryColors: Record<string, string> = {
  general: "from-slate-600 via-slate-500 to-slate-700",
  movies: "from-blue-600 via-indigo-500 to-purple-600",
  music: "from-pink-500 via-purple-500 to-indigo-600",
  live: "from-red-500 via-orange-500 to-yellow-500",
  adult: "from-purple-600 via-pink-500 to-red-500",
};

const categoryLabels: Record<string, string> = {
  all: "All Rooms",
  general: "General",
  movies: "Movies",
  music: "Music",
  live: "Live",
  adult: "18+",
};

export default function Theater() {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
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

  const filteredRooms = selectedCategory === "all" 
    ? rooms 
    : rooms.filter(r => r.category === selectedCategory);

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
    <div className="min-h-screen bg-black text-white overflow-hidden">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 via-black to-black" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-pink-600/10 rounded-full blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-black/50 to-black" />
      </div>

      <header className="relative z-20 flex items-center justify-between p-4 md:p-6 border-b border-white/5 backdrop-blur-xl bg-black/30 sticky top-0">
        <Link href="/app">
          <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white" data-testid="button-back">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
        </Link>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Tv className="w-6 h-6 text-purple-400" />
            <Sparkles className="w-3 h-3 text-pink-400 absolute -top-1 -right-1 animate-pulse" />
          </div>
          <span className="font-display font-bold text-2xl tracking-tighter bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            THEATER
          </span>
        </div>
        {isAuthenticated ? (
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 border-0" data-testid="button-create-room">
                <Plus className="w-4 h-4 mr-1" />
                Create Room
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-black/95 border-purple-500/20 backdrop-blur-xl">
              <DialogHeader>
                <DialogTitle className="font-display text-xl bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Create Theater Room
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label className="text-gray-300">Room Name</Label>
                  <Input
                    value={newRoom.name}
                    onChange={(e) => setNewRoom({ ...newRoom, name: e.target.value })}
                    placeholder="My Chill Room"
                    className="bg-white/5 border-white/10 focus:border-purple-500/50"
                    data-testid="input-room-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">Description</Label>
                  <Textarea
                    value={newRoom.description}
                    onChange={(e) => setNewRoom({ ...newRoom, description: e.target.value })}
                    placeholder="What's this room about?"
                    className="bg-white/5 border-white/10 focus:border-purple-500/50"
                    data-testid="input-room-description"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">Category</Label>
                  <Select value={newRoom.category} onValueChange={(v) => setNewRoom({ ...newRoom, category: v })}>
                    <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-black/95 border-white/10">
                      <SelectItem value="general">General</SelectItem>
                      <SelectItem value="movies">Movies</SelectItem>
                      <SelectItem value="music">Music</SelectItem>
                      <SelectItem value="live">Live</SelectItem>
                      <SelectItem value="adult">Adult (21+)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">Video URL (YouTube, Vimeo, etc.)</Label>
                  <Input
                    value={newRoom.videoUrl}
                    onChange={(e) => setNewRoom({ ...newRoom, videoUrl: e.target.value })}
                    placeholder="https://youtube.com/watch?v=..."
                    className="bg-white/5 border-white/10 focus:border-purple-500/50"
                    data-testid="input-video-url"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">Video Title</Label>
                  <Input
                    value={newRoom.videoTitle}
                    onChange={(e) => setNewRoom({ ...newRoom, videoTitle: e.target.value })}
                    placeholder="What are we watching?"
                    className="bg-white/5 border-white/10 focus:border-purple-500/50"
                    data-testid="input-video-title"
                  />
                </div>
                <div className="flex items-center justify-between py-2">
                  <Label className="text-gray-300">Private Room</Label>
                  <Switch
                    checked={newRoom.isPrivate}
                    onCheckedChange={(v) => setNewRoom({ ...newRoom, isPrivate: v })}
                    data-testid="switch-private"
                  />
                </div>
                <Button
                  onClick={handleCreateRoom}
                  disabled={!newRoom.name.trim() || createRoomMutation.isPending}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 font-display font-bold"
                  data-testid="button-submit-room"
                >
                  {createRoomMutation.isPending ? "Creating..." : "Create Room"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        ) : (
          <div className="w-28" />
        )}
      </header>

      <main className="relative z-10 container mx-auto px-4 py-8 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10 space-y-4"
        >
          <h1 className="text-4xl md:text-6xl font-display font-black uppercase tracking-tighter">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 animate-gradient">
              Community Theater
            </span>
          </h1>
          <p className="text-gray-400 max-w-lg mx-auto text-lg">
            Watch together. Chat together. <span className="text-purple-400">Vibe together.</span>
          </p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-wrap justify-center gap-2 mb-8"
        >
          {Object.entries(categoryLabels).map(([key, label]) => (
            <Button
              key={key}
              variant={selectedCategory === key ? "default" : "ghost"}
              size="sm"
              onClick={() => setSelectedCategory(key)}
              className={cn(
                "rounded-full transition-all",
                selectedCategory === key 
                  ? "bg-purple-600 text-white" 
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              )}
              data-testid={`filter-${key}`}
            >
              {label}
            </Button>
          ))}
        </motion.div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="relative">
              <div className="w-12 h-12 border-2 border-purple-500/30 rounded-full" />
              <div className="absolute inset-0 w-12 h-12 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            </div>
          </div>
        ) : filteredRooms.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-purple-600/20 to-pink-600/20 flex items-center justify-center">
              <Tv className="w-10 h-10 text-gray-500" />
            </div>
            <p className="text-gray-400 text-xl font-display">No rooms found</p>
            {isAuthenticated && selectedCategory === "all" && (
              <p className="text-gray-600 text-sm mt-2">Be the first to create one!</p>
            )}
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredRooms.map((room, index) => (
                <motion.div
                  key={room.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: index * 0.05, type: "spring", stiffness: 300, damping: 25 }}
                >
                  <Link href={`/theater/${room.id}`}>
                    <Card
                      className="bg-black/40 border-white/5 hover:border-purple-500/50 transition-all duration-300 cursor-pointer group overflow-hidden backdrop-blur-sm hover:shadow-lg hover:shadow-purple-500/10"
                      data-testid={`card-room-${room.id}`}
                    >
                      <div className={cn(
                        "h-32 bg-gradient-to-br flex items-center justify-center relative overflow-hidden",
                        categoryColors[room.category || "general"]
                      )}>
                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
                        <div className="absolute inset-0 opacity-30">
                          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,_rgba(255,255,255,0.1),_transparent_50%)]" />
                        </div>
                        <motion.div 
                          className="text-white/90 relative z-10"
                          whileHover={{ scale: 1.2, rotate: 5 }}
                          transition={{ type: "spring", stiffness: 400 }}
                        >
                          {categoryIcons[room.category || "general"]}
                        </motion.div>
                        {room.isLive && (
                          <div className="absolute top-3 right-3 bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-lg shadow-red-500/30">
                            <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
                            LIVE
                          </div>
                        )}
                        {room.isPrivate && (
                          <div className="absolute top-3 left-3 bg-black/50 p-1.5 rounded-full backdrop-blur-sm">
                            <Lock className="w-4 h-4 text-white/80" />
                          </div>
                        )}
                        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/80 to-transparent" />
                      </div>
                      <CardContent className="p-5 space-y-3 relative">
                        <h3 className="font-display font-bold text-xl truncate group-hover:text-purple-400 transition-colors" data-testid={`text-room-name-${room.id}`}>
                          {room.name}
                        </h3>
                        {room.videoTitle && (
                          <div className="flex items-center gap-2 text-sm text-gray-400">
                            <Play className="w-4 h-4 text-purple-400" />
                            <span className="truncate">{room.videoTitle}</span>
                          </div>
                        )}
                        {room.description && (
                          <p className="text-sm text-gray-500 line-clamp-2 leading-relaxed">{room.description}</p>
                        )}
                        <div className="flex items-center justify-between pt-3 border-t border-white/5">
                          <span className="text-xs text-gray-500 capitalize px-2 py-1 bg-white/5 rounded-full">
                            {room.category}
                          </span>
                          <span className="flex items-center gap-1.5 text-xs text-gray-400">
                            <Users className="w-4 h-4" />
                            <span>{room.maxUsers}</span>
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>
    </div>
  );
}
