import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Heart, Flame, Moon, Coffee, Sparkles, MessageCircle, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

interface Mood {
  id: string;
  name: string;
  emoji: string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  description: string;
}

const moods: Mood[] = [
  { 
    id: "horny", 
    name: "Horny", 
    emoji: "🔥", 
    icon: Flame, 
    color: "text-orange-500", 
    bgColor: "bg-orange-500/20 border-orange-500/50",
    description: "Looking for some heat"
  },
  { 
    id: "cuddle", 
    name: "Cuddle", 
    emoji: "🤗", 
    icon: Heart, 
    color: "text-pink-500", 
    bgColor: "bg-pink-500/20 border-pink-500/50",
    description: "Just want to be held"
  },
  { 
    id: "chill", 
    name: "Chill", 
    emoji: "😌", 
    icon: Moon, 
    color: "text-blue-400", 
    bgColor: "bg-blue-500/20 border-blue-500/50",
    description: "Low-key vibes only"
  },
  { 
    id: "date", 
    name: "Date Night", 
    emoji: "🍷", 
    icon: Sparkles, 
    color: "text-purple-400", 
    bgColor: "bg-purple-500/20 border-purple-500/50",
    description: "Ready to go out"
  },
  { 
    id: "hangout", 
    name: "Hangout", 
    emoji: "☕", 
    icon: Coffee, 
    color: "text-amber-400", 
    bgColor: "bg-amber-500/20 border-amber-500/50",
    description: "Just looking for company"
  },
];

interface MoodMatch {
  id: string;
  firstName: string | null;
  profileImageUrl: string | null;
  selfieImageUrl: string | null;
  bio: string | null;
  mood: string;
  trustScore: number;
}

export default function MoodMatch() {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [myMood, setMyMood] = useState<string | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: matches = [], isLoading } = useQuery({
    queryKey: ["/api/mood/matches", selectedMood],
    queryFn: async () => {
      if (!selectedMood) return [];
      const res = await fetch(`/api/mood/matches?mood=${selectedMood}`, { credentials: "include" });
      if (!res.ok) return [];
      return res.json() as Promise<MoodMatch[]>;
    },
    enabled: !!selectedMood && !!myMood,
  });

  const setMoodMutation = useMutation({
    mutationFn: async (mood: string) => {
      const res = await fetch("/api/mood", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ mood }),
      });
      if (!res.ok) throw new Error("Failed to set mood");
      return res.json();
    },
    onSuccess: (_, mood) => {
      setMyMood(mood);
      setSelectedMood(mood);
      toast({ title: `Mood set to ${moods.find(m => m.id === mood)?.name}!` });
    },
  });

  const connectMutation = useMutation({
    mutationFn: async (targetUserId: string) => {
      const res = await fetch("/api/matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ userId1: user?.id, userId2: targetUserId, status: "pending" }),
      });
      if (!res.ok) throw new Error("Failed to connect");
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Connection request sent!" });
    },
  });

  const currentMoodInfo = moods.find(m => m.id === myMood);

  return (
    <div className="min-h-screen bg-black text-white font-sans">
      <header className="border-b border-white/5 backdrop-blur-md bg-black/50 sticky top-0 z-20">
        <div className="container mx-auto px-4 py-6 flex items-center justify-between">
          <Link href="/radar">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="font-display font-bold text-xl tracking-tighter">MOOD MATCH</h1>
          <div className="w-10" />
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h2 className="text-3xl font-display font-black uppercase mb-2">
            What's Your <span className="text-primary">Mood</span>?
          </h2>
          <p className="text-gray-400">
            Match with people feeling the same way right now
          </p>
        </motion.div>

        {/* Current Mood Display */}
        {myMood && currentMoodInfo && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-8"
          >
            <Card className={`${currentMoodInfo.bgColor} border`}>
              <CardContent className="p-4 text-center">
                <p className="text-sm text-gray-400 mb-1">Your current mood</p>
                <div className="flex items-center justify-center gap-2">
                  <span className="text-4xl">{currentMoodInfo.emoji}</span>
                  <span className={`text-2xl font-bold ${currentMoodInfo.color}`}>{currentMoodInfo.name}</span>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="mt-2 text-gray-400"
                  onClick={() => setMyMood(null)}
                >
                  Change mood
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Mood Selection */}
        {!myMood && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            {moods.map((mood, index) => {
              const Icon = mood.icon;
              return (
                <motion.div
                  key={mood.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card 
                    className={`${mood.bgColor} border cursor-pointer hover:scale-105 transition-transform`}
                    onClick={() => setMoodMutation.mutate(mood.id)}
                    data-testid={`mood-${mood.id}`}
                  >
                    <CardContent className="p-6 text-center">
                      <span className="text-4xl mb-2 block">{mood.emoji}</span>
                      <h3 className={`font-bold ${mood.color}`}>{mood.name}</h3>
                      <p className="text-xs text-gray-400 mt-1">{mood.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Mood Filter (when mood is set) */}
        {myMood && (
          <>
            <div className="flex gap-2 overflow-x-auto pb-4 mb-6">
              {moods.map((mood) => (
                <Button
                  key={mood.id}
                  variant={selectedMood === mood.id ? "default" : "outline"}
                  className={selectedMood === mood.id ? mood.bgColor : ""}
                  onClick={() => setSelectedMood(mood.id)}
                  data-testid={`filter-${mood.id}`}
                >
                  <span className="mr-2">{mood.emoji}</span>
                  {mood.name}
                </Button>
              ))}
            </div>

            {/* Matches */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold">
                People feeling {moods.find(m => m.id === selectedMood)?.name.toLowerCase()}
              </h3>
              
              {isLoading ? (
                <div className="text-center text-gray-400 py-8">Finding matches...</div>
              ) : matches.length === 0 ? (
                <div className="text-center py-12">
                  <User className="w-16 h-16 mx-auto mb-4 text-gray-600" />
                  <p className="text-gray-400">No one with this mood right now</p>
                  <p className="text-sm text-gray-500 mt-2">Check back later or try a different mood</p>
                </div>
              ) : (
                <AnimatePresence>
                  {matches.map((match, index) => {
                    const moodInfo = moods.find(m => m.id === match.mood);
                    const userImage = match.profileImageUrl || match.selfieImageUrl;
                    return (
                      <motion.div
                        key={match.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ delay: index * 0.05 }}
                        data-testid={`match-${match.id}`}
                      >
                        <Card className="bg-white/5 border-white/10 hover:border-primary/50 transition-colors">
                          <CardContent className="p-4">
                            <div className="flex items-center gap-4">
                              <Avatar className="w-16 h-16 border-2 border-primary/30">
                                {userImage ? <AvatarImage src={userImage} /> : null}
                                <AvatarFallback>{match.firstName?.[0] || "?"}</AvatarFallback>
                              </Avatar>
                              
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <h4 className="font-bold">{match.firstName || "Anonymous"}</h4>
                                  {moodInfo && (
                                    <Badge className={moodInfo.bgColor}>
                                      {moodInfo.emoji} {moodInfo.name}
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-sm text-gray-400 line-clamp-2">
                                  {match.bio || "No bio"}
                                </p>
                              </div>
                              
                              <Button 
                                className="bg-primary"
                                onClick={() => connectMutation.mutate(match.id)}
                                disabled={connectMutation.isPending}
                                data-testid={`connect-${match.id}`}
                              >
                                <MessageCircle className="w-4 h-4 mr-2" />
                                Connect
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
