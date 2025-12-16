import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { ChevronLeft, Heart, Sparkles, Send, MessageSquare, Trophy, Crown, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import poolBg from "@assets/generated_images/abstract_pool_party_water_splash_luxury.png";

interface Attendee {
  id: number;
  userId: string;
  name: string;
  imageUrl: string | null;
  isPride: boolean;
  voteCount: number;
}

const DEMO_ATTENDEES: Attendee[] = [
  { id: 1, userId: "demo1", name: "Jade", imageUrl: null, isPride: false, voteCount: 42 },
  { id: 2, userId: "demo2", name: "Marcus", imageUrl: null, isPride: false, voteCount: 38 },
  { id: 3, userId: "demo3", name: "Raven", imageUrl: null, isPride: false, voteCount: 35 },
  { id: 4, userId: "demo4", name: "Phoenix", imageUrl: null, isPride: false, voteCount: 31 },
];

export default function PoolParty() {
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();
  const [suggestion, setSuggestion] = useState("");
  const [showSuggestionSuccess, setShowSuggestionSuccess] = useState(false);
  const [votedFor, setVotedFor] = useState<Set<number>>(new Set());
  const suggestionBoxRef = useRef<HTMLDivElement>(null);

  const { data: attendees = DEMO_ATTENDEES, isError } = useQuery<Attendee[]>({
    queryKey: ["/api/pool-party/attendees"],
    enabled: isAuthenticated,
  });

  const voteMutation = useMutation({
    mutationFn: async (attendeeId: number) => {
      return apiRequest("POST", "/api/pool-party/vote", { attendeeId, isPride: false });
    },
    onSuccess: (_, attendeeId) => {
      setVotedFor(prev => new Set(Array.from(prev).concat([attendeeId])));
      queryClient.invalidateQueries({ queryKey: ["/api/pool-party/attendees"] });
    },
  });

  const suggestionMutation = useMutation({
    mutationFn: async (content: string) => {
      return apiRequest("POST", "/api/pool-party/suggestion", { content, isPride: false });
    },
    onSuccess: () => {
      setSuggestion("");
      setShowSuggestionSuccess(true);
      setTimeout(() => setShowSuggestionSuccess(false), 2000);
    },
  });

  const handleVote = (attendeeId: number) => {
    if (!votedFor.has(attendeeId)) {
      voteMutation.mutate(attendeeId);
    }
  };

  const handleSuggestion = () => {
    if (suggestion.trim()) {
      suggestionMutation.mutate(suggestion);
    }
  };

  const getTierBadge = () => {
    if (!user) return null;
    if (user.tier === 3) return { label: "Just The Tip", votes: 2, color: "from-purple-500 to-pink-500" };
    if (user.tier === 2) return { label: "The Taint", votes: 1, color: "from-amber-500 to-orange-500" };
    return { label: "Guest", votes: 1, color: "from-gray-500 to-gray-600" };
  };

  const tierBadge = getTierBadge();
  const sortedAttendees = [...(attendees || DEMO_ATTENDEES)].sort((a, b) => b.voteCount - a.voteCount);

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      <div 
        className="absolute inset-0 bg-cover bg-center opacity-30"
        style={{ backgroundImage: `url(${poolBg})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-cyan-900/20 via-black/60 to-black" />

      <div className="relative z-10">
        <header className="p-4 flex items-center justify-between">
          <Link href="/app">
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" data-testid="button-back">
              <ChevronLeft className="w-6 h-6" />
            </Button>
          </Link>
          <h1 className="text-2xl font-display font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            Pool Party
          </h1>
          <div className="w-10" />
        </header>

        {tierBadge && (
          <div className="px-4 mb-4">
            <div className={cn(
              "inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r",
              tierBadge.color
            )}>
              <Crown className="w-4 h-4" />
              <span className="text-sm font-bold">{tierBadge.label}</span>
              <span className="text-xs opacity-80">({tierBadge.votes} vote{tierBadge.votes > 1 ? 's' : ''} per pick)</span>
            </div>
          </div>
        )}

        <section className="px-4 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-yellow-500" />
            <h2 className="text-lg font-bold">Vote for Attendees</h2>
          </div>
          
          <ScrollArea className="w-full">
            <div className="flex gap-4 pb-4">
              {sortedAttendees.map((attendee, index) => (
                <motion.div
                  key={attendee.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="w-40 bg-black/50 border-white/10 backdrop-blur-md overflow-hidden">
                    <div className="relative h-40 bg-gradient-to-br from-cyan-600 to-blue-700 flex items-center justify-center">
                      {index === 0 && (
                        <div className="absolute top-2 right-2">
                          <Crown className="w-6 h-6 text-yellow-400" />
                        </div>
                      )}
                      <span className="text-4xl font-display font-bold text-white/80">
                        {attendee.name[0]}
                      </span>
                    </div>
                    <CardContent className="p-3">
                      <h3 className="font-bold text-white truncate">{attendee.name}</h3>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-sm text-cyan-400 font-mono">{attendee.voteCount} votes</span>
                        <Button
                          size="sm"
                          variant={votedFor.has(attendee.id) ? "secondary" : "default"}
                          onClick={() => handleVote(attendee.id)}
                          disabled={votedFor.has(attendee.id) || !isAuthenticated}
                          className={cn(
                            "h-8 px-3",
                            votedFor.has(attendee.id) 
                              ? "bg-green-600/50" 
                              : "bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
                          )}
                          data-testid={`button-vote-${attendee.id}`}
                        >
                          {votedFor.has(attendee.id) ? (
                            <Star className="w-4 h-4 fill-current" />
                          ) : (
                            <Heart className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </ScrollArea>
        </section>

        <section className="px-4 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <MessageSquare className="w-5 h-5 text-purple-400" />
            <h2 className="text-lg font-bold">Suggestion Box</h2>
          </div>
          
          <div 
            ref={suggestionBoxRef}
            className="relative bg-gradient-to-br from-purple-900/50 to-pink-900/50 rounded-2xl p-6 border border-purple-500/30 backdrop-blur-md overflow-hidden"
          >
            <AnimatePresence>
              {showSuggestionSuccess && (
                <motion.div
                  initial={{ scale: 0, y: -100 }}
                  animate={{ scale: 1, y: 0, rotate: [0, -5, 5, 0] }}
                  exit={{ scale: 0, y: 100, opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center bg-black/80 z-10"
                >
                  <div className="text-center">
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ repeat: 2, duration: 0.3 }}
                    >
                      <Sparkles className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
                    </motion.div>
                    <p className="text-xl font-bold text-white">Suggestion Dropped!</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            
            <div className="flex gap-3">
              <Input
                value={suggestion}
                onChange={(e) => setSuggestion(e.target.value)}
                placeholder="Drop your suggestion here..."
                className="bg-black/50 border-purple-500/30 text-white placeholder:text-gray-400"
                onKeyPress={(e) => e.key === 'Enter' && handleSuggestion()}
                data-testid="input-suggestion"
              />
              <Button
                onClick={handleSuggestion}
                disabled={!suggestion.trim() || !isAuthenticated || suggestionMutation.isPending}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                data-testid="button-submit-suggestion"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-gray-400 mt-3">Your suggestion helps shape the party experience</p>
          </div>
        </section>

        {!isAuthenticated && (
          <div className="px-4 pb-8">
            <div className="bg-gradient-to-r from-purple-600/30 to-pink-600/30 rounded-xl p-4 border border-purple-500/30 text-center">
              <p className="text-sm text-gray-300 mb-3">Sign in to vote and submit suggestions</p>
              <Link href="/">
                <Button className="bg-white text-black hover:bg-gray-200" data-testid="button-signin">
                  Sign In
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
