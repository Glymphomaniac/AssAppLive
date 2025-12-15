import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { ChevronLeft, Plus, Users, Lock, Heart, Sparkles, MessageCircle, PartyPopper, Check, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import type { PrideRoom } from "@shared/schema";

const prideSubscribe = async (priceId: string, setSubscribing: (v: string | null) => void, tierName: string, isAuthenticated: boolean) => {
  if (!isAuthenticated) {
    window.location.href = "/api/login";
    return;
  }
  setSubscribing(tierName);
  try {
    const response = await apiRequest("POST", "/api/stripe/checkout", { priceId });
    const data = await response.json();
    if (data.url) {
      window.location.href = data.url;
    }
  } catch (error) {
    console.error("Checkout error:", error);
  } finally {
    setSubscribing(null);
  }
};

const categoryEmojis: Record<string, string> = {
  general: "🏳️‍🌈",
  meetup: "🤝",
  dating: "💕",
  support: "💜",
  celebration: "🎉",
};

const categoryColors: Record<string, string> = {
  general: "from-red-500 via-yellow-500 via-green-500 via-blue-500 to-purple-500",
  meetup: "from-cyan-500 to-blue-600",
  dating: "from-pink-500 to-rose-600",
  support: "from-purple-500 to-indigo-600",
  celebration: "from-yellow-400 to-orange-500",
};

const prideTiers = [
  {
    name: "Just the Taint",
    price: "$10.99/mo",
    priceId: "price_1SeMVw9LxCAROUlEJi0tvZlr",
    description: "Dip your toes in.",
    features: [
      "Access Pride rooms",
      "Basic chat features",
      "Community events",
    ],
    bg: "bg-gradient-to-b from-pink-900/30 to-black",
    border: "border-pink-500/50",
    buttonVariant: "outline" as const,
  },
  {
    name: "Just the Tip",
    price: "$18.99/mo",
    priceId: "price_1SeMVv9LxCAROUlEAxGghe6f",
    description: "Go deeper.",
    features: [
      "All Taint features",
      "Private rooms access",
      "Priority matching",
      "No ads",
    ],
    bg: "bg-gradient-to-b from-purple-900/30 to-black",
    border: "border-purple-500/50",
    buttonVariant: "default" as const,
    popular: true,
  },
  {
    name: "DarkStar Verified",
    price: "Invite Only",
    priceId: "price_1SeMVx9LxCAROUlEx5wO0NqW",
    description: "Elite Pride status.",
    features: [
      "All Tip features",
      "Verified rainbow badge",
      "VIP events access",
      "Concierge support",
      "Incognito mode",
    ],
    bg: "bg-black",
    border: "border-yellow-500",
    buttonVariant: "ghost" as const,
    exclusive: true,
  },
];

export default function Pride() {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [subscribing, setSubscribing] = useState<string | null>(null);
  const [newRoom, setNewRoom] = useState({
    name: "",
    description: "",
    category: "general",
    emoji: "🏳️‍🌈",
    isPrivate: false,
  });

  const { data: rooms = [], isLoading } = useQuery<PrideRoom[]>({
    queryKey: ["/api/pride/rooms"],
  });

  const createRoomMutation = useMutation({
    mutationFn: async (roomData: typeof newRoom) => {
      return apiRequest("POST", "/api/pride/rooms", roomData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pride/rooms"] });
      setIsCreateOpen(false);
      setNewRoom({ name: "", description: "", category: "general", emoji: "🏳️‍🌈", isPrivate: false });
    },
  });

  const handleCreateRoom = () => {
    if (newRoom.name.trim()) {
      createRoomMutation.mutate(newRoom);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="fixed inset-0 bg-gradient-to-b from-pink-900/10 via-purple-900/10 via-blue-900/10 to-black pointer-events-none" />
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 rounded-full"
            style={{
              background: `hsl(${(i * 360) / 20}, 70%, 50%)`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -20, 0],
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      <header className="relative z-20 flex items-center justify-between p-4 md:p-6 border-b border-white/5 backdrop-blur-md bg-black/50 sticky top-0">
        <Link href="/app">
          <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white" data-testid="button-back">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-2xl">🏳️‍🌈</span>
          <span className="font-display font-bold text-xl tracking-tighter bg-gradient-to-r from-red-500 via-yellow-500 via-green-500 via-blue-500 to-purple-500 bg-clip-text text-transparent">PRIDE</span>
        </div>
        {isAuthenticated && (
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="border-pink-500/50 text-pink-400 hover:bg-pink-500/10" data-testid="button-create-room">
                <Plus className="w-4 h-4 mr-1" />
                Create Room
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-black/95 border-white/10">
              <DialogHeader>
                <DialogTitle className="font-display text-xl flex items-center gap-2">
                  <span>🏳️‍🌈</span> Create Pride Room
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>Room Name</Label>
                  <Input
                    value={newRoom.name}
                    onChange={(e) => setNewRoom({ ...newRoom, name: e.target.value })}
                    placeholder="Safe Space Lounge"
                    className="bg-white/5 border-white/10"
                    data-testid="input-room-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={newRoom.description}
                    onChange={(e) => setNewRoom({ ...newRoom, description: e.target.value })}
                    placeholder="A welcoming space for everyone..."
                    className="bg-white/5 border-white/10"
                    data-testid="input-room-description"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={newRoom.category} onValueChange={(v) => setNewRoom({ ...newRoom, category: v, emoji: categoryEmojis[v] })}>
                    <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">🏳️‍🌈 General</SelectItem>
                      <SelectItem value="meetup">🤝 Meetup</SelectItem>
                      <SelectItem value="dating">💕 Dating</SelectItem>
                      <SelectItem value="support">💜 Support</SelectItem>
                      <SelectItem value="celebration">🎉 Celebration</SelectItem>
                    </SelectContent>
                  </Select>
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
                  className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700"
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
            <span className="bg-gradient-to-r from-red-500 via-yellow-500 via-green-500 via-blue-500 to-purple-500 bg-clip-text text-transparent">Pride Community</span>
          </h1>
          <p className="text-gray-400 max-w-lg mx-auto">
            Love is love. Connect, celebrate, and be yourself.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {prideTiers.map((tier, index) => (
            <motion.div
              key={tier.name}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5 }}
            >
              <Card className={cn(
                "relative h-full border backdrop-blur-sm overflow-hidden flex flex-col",
                tier.border,
                tier.bg
              )}>
                {tier.popular && (
                  <div className="absolute top-0 right-0 bg-gradient-to-r from-pink-500 to-purple-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg font-heading">
                    MOST POPULAR
                  </div>
                )}
                {tier.exclusive && (
                  <div className="absolute top-0 right-0 bg-gradient-to-r from-yellow-400 to-orange-500 text-black text-xs font-bold px-3 py-1 rounded-bl-lg font-heading flex items-center gap-1">
                    <Star className="w-3 h-3 fill-black" /> EXCLUSIVE
                  </div>
                )}
                <CardHeader className="pb-2">
                  <h3 className={cn("text-xl font-display font-bold", tier.exclusive ? "text-yellow-400" : "text-white")}>
                    {tier.name}
                  </h3>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold">{tier.price}</span>
                  </div>
                  <p className="text-sm text-gray-400 italic">{tier.description}</p>
                </CardHeader>
                <CardContent className="space-y-3 pt-4 flex-grow">
                  <ul className="space-y-2">
                    {tier.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-sm text-gray-300">
                        <Check className="w-4 h-4 text-pink-400 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button
                    variant={tier.buttonVariant}
                    className={cn(
                      "w-full",
                      tier.popular && "bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700",
                      tier.exclusive && "border-yellow-500/50 text-yellow-400 hover:bg-yellow-500/10"
                    )}
                    onClick={() => prideSubscribe(tier.priceId, setSubscribing, tier.name, isAuthenticated)}
                    disabled={subscribing === tier.name}
                    data-testid={`button-tier-${tier.name.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {subscribing === tier.name ? "Processing..." : tier.exclusive ? "Request Invite" : "Subscribe"}
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>

        <h2 className="text-2xl font-display font-bold mb-6 text-center bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">Community Rooms</h2>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-pink-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : rooms.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <span className="text-6xl mb-4 block">🏳️‍🌈</span>
            <p className="text-gray-500 text-lg">No rooms yet</p>
            {isAuthenticated && (
              <p className="text-gray-600 text-sm mt-2">Be the first to create a safe space!</p>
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
                <Link href={`/pride/${room.id}`}>
                  <Card
                    className="bg-card/30 border-white/5 hover:border-pink-500/50 transition-all cursor-pointer group overflow-hidden"
                    data-testid={`card-room-${room.id}`}
                  >
                    <div className={cn("h-24 bg-gradient-to-br flex items-center justify-center relative", categoryColors[room.category || "general"])}>
                      <span className="text-4xl transform group-hover:scale-110 transition-transform">
                        {room.emoji || categoryEmojis[room.category || "general"]}
                      </span>
                      {room.isPrivate && (
                        <div className="absolute top-2 left-2">
                          <Lock className="w-4 h-4 text-white/70" />
                        </div>
                      )}
                    </div>
                    <CardContent className="p-4 space-y-2">
                      <h3 className="font-display font-bold text-lg truncate group-hover:text-pink-400 transition-colors" data-testid={`text-room-name-${room.id}`}>
                        {room.name}
                      </h3>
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
