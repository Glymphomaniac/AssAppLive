import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { ChevronLeft, Heart, Sparkles, Send, MessageSquare, Trophy, Crown, Star, Rainbow } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";

interface Attendee {
  id: number;
  userId: string;
  name: string;
  imageUrl: string | null;
  isPride: boolean;
  voteCount: number;
}

const DEMO_ATTENDEES: Attendee[] = [
  { id: 101, userId: "pride1", name: "Alex", imageUrl: null, isPride: true, voteCount: 55 },
  { id: 102, userId: "pride2", name: "Jordan", imageUrl: null, isPride: true, voteCount: 48 },
  { id: 103, userId: "pride3", name: "Quinn", imageUrl: null, isPride: true, voteCount: 42 },
  { id: 104, userId: "pride4", name: "River", imageUrl: null, isPride: true, voteCount: 37 },
];

const PRIDE_COLORS = [
  "from-red-500 to-orange-500",
  "from-orange-500 to-yellow-500", 
  "from-yellow-500 to-green-500",
  "from-green-500 to-blue-500",
  "from-blue-500 to-purple-500",
  "from-purple-500 to-pink-500",
];

export default function PrideCommunity() {
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();
  const [suggestion, setSuggestion] = useState("");
  const [showSuggestionSuccess, setShowSuggestionSuccess] = useState(false);
  const [votedFor, setVotedFor] = useState<Set<number>>(new Set());
  const suggestionBoxRef = useRef<HTMLDivElement>(null);

  const { data: attendees = DEMO_ATTENDEES, isError } = useQuery<Attendee[]>({
    queryKey: ["/api/pool-party/attendees", { pride: true }],
    queryFn: async () => {
      const res = await fetch("/api/pool-party/attendees?pride=true");
      if (!res.ok) {
        const error = await res.text();
        throw new Error(error || "Failed to fetch attendees");
      }
      return res.json();
    },
    enabled: isAuthenticated,
  });

  const voteMutation = useMutation({
    mutationFn: async (attendeeId: number) => {
      return apiRequest("POST", "/api/pool-party/vote", { attendeeId, isPride: true });
    },
    onSuccess: (_, attendeeId) => {
      setVotedFor(prev => new Set(Array.from(prev).concat([attendeeId])));
      queryClient.invalidateQueries({ queryKey: ["/api/pool-party/attendees", { pride: true }] });
    },
  });

  const suggestionMutation = useMutation({
    mutationFn: async (content: string) => {
      return apiRequest("POST", "/api/pool-party/suggestion", { content, isPride: true });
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
  const sortedAttendees = [...(attendees.length ? attendees : DEMO_ATTENDEES)].sort((a, b) => b.voteCount - a.voteCount);

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-red-900/20 via-purple-900/20 to-blue-900/20" />
      <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-red-500 via-yellow-500 via-green-500 via-blue-500 to-purple-500" />

      <div className="relative z-10">
        <header className="p-4 flex items-center justify-between">
          <Link href="/app">
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" data-testid="button-back">
              <ChevronLeft className="w-6 h-6" />
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Rainbow className="w-6 h-6 text-pink-400" />
            <h1 className="text-2xl font-display font-bold bg-gradient-to-r from-red-400 via-yellow-400 via-green-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              Pride Community
            </h1>
          </div>
          <div className="w-10" />
        </header>

        <div className="px-4 mb-6">
          <p className="text-center text-gray-300 text-sm">
            A safe, inclusive space for our LGBTQ+ community
          </p>
        </div>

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
            <h2 className="text-lg font-bold">Vote for Community Stars</h2>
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
                    <div className={cn(
                      "relative h-40 bg-gradient-to-br flex items-center justify-center",
                      PRIDE_COLORS[index % PRIDE_COLORS.length]
                    )}>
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
                        <span className="text-sm text-pink-400 font-mono">{attendee.voteCount} votes</span>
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
                          data-testid={`button-vote-pride-${attendee.id}`}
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
            <h2 className="text-lg font-bold">Community Suggestions</h2>
          </div>
          
          <div 
            ref={suggestionBoxRef}
            className="relative bg-gradient-to-br from-pink-900/50 to-purple-900/50 rounded-2xl p-6 border border-pink-500/30 backdrop-blur-md overflow-hidden"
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
                    <p className="text-xl font-bold text-white">Suggestion Added!</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            
            <div className="flex gap-3">
              <Input
                value={suggestion}
                onChange={(e) => setSuggestion(e.target.value)}
                placeholder="Share your ideas for the community..."
                className="bg-black/50 border-pink-500/30 text-white placeholder:text-gray-400"
                onKeyPress={(e) => e.key === 'Enter' && handleSuggestion()}
                data-testid="input-pride-suggestion"
              />
              <Button
                onClick={handleSuggestion}
                disabled={!suggestion.trim() || !isAuthenticated || suggestionMutation.isPending}
                className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
                data-testid="button-submit-pride-suggestion"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-gray-400 mt-3">Your voice helps shape our inclusive community</p>
          </div>
        </section>

        {!isAuthenticated && (
          <div className="px-4 pb-8">
            <div className="bg-gradient-to-r from-pink-600/30 to-purple-600/30 rounded-xl p-4 border border-pink-500/30 text-center">
              <p className="text-sm text-gray-300 mb-3">Sign in to participate in the Pride community</p>
              <Link href="/">
                <Button className="bg-white text-black hover:bg-gray-200" data-testid="button-signin-pride">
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
