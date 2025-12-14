import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { ChevronLeft, Heart, Sparkles, Send, MessageSquare, Trophy, Crown, Star, Rainbow, Zap, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface Price {
  id: string;
  unit_amount: number;
  currency: string;
  recurring: { interval: string } | null;
  active: boolean;
}

interface Product {
  id: string;
  name: string;
  description: string;
  active: boolean;
  metadata: Record<string, string>;
  prices: Price[];
}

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

const TIER_CONFIG = [
  {
    name: "Guest List",
    tier: 1,
    price: "Free",
    description: "Look but don't touch.",
    features: [
      "Browse public profiles",
      "1 Match per day",
      "Standard visibility",
    ],
    gradient: "from-gray-700 to-gray-900",
    border: "border-white/10",
  },
  {
    name: "Just The Taint",
    tier: 2,
    description: "Get wet.",
    features: [
      "Unlimited Matches",
      "See who likes you",
      "Priority placement",
      "No ads",
    ],
    gradient: "from-purple-900 to-pink-900",
    border: "border-purple-500/50",
    popular: true,
  },
  {
    name: "Just The Tip",
    tier: 3,
    description: "Premium access.",
    features: [
      "All Taint features",
      "Private events access",
      "Concierge matching",
      "Incognito mode",
      "Drift™ access",
    ],
    gradient: "from-pink-900 to-red-900",
    border: "border-pink-500/50",
  },
  {
    name: "DarkStarVerified",
    tier: 4,
    description: "Invite only. Full verification required.",
    features: [
      "All Just The Tip features",
      "DarkStar Verified™ Badge",
      "Elite-only events",
      "Personal concierge",
    ],
    gradient: "from-amber-900 to-yellow-900",
    border: "border-amber-500/50",
    exclusive: true,
    inviteOnly: true,
  },
];

export default function PrideCommunity() {
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [suggestion, setSuggestion] = useState("");
  const [showSuggestionSuccess, setShowSuggestionSuccess] = useState(false);
  const [votedFor, setVotedFor] = useState<Set<number>>(new Set());
  const [selectedInterval, setSelectedInterval] = useState<"month" | "year">("month");
  const suggestionBoxRef = useRef<HTMLDivElement>(null);

  const { data: productsData, isLoading: productsLoading } = useQuery<{ data: Product[] }>({
    queryKey: ["/api/stripe/products-with-prices"],
  });

  const checkoutMutation = useMutation({
    mutationFn: async (priceId: string) => {
      const res = await apiRequest("POST", "/api/stripe/checkout", { priceId });
      return res.json();
    },
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Checkout Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const products = productsData?.data || [];

  const getProductPrice = (tierName: string, interval: "month" | "year") => {
    const product = products.find((p) =>
      p.name.toLowerCase().includes(tierName.toLowerCase().replace("just the ", ""))
    );
    if (!product) return null;
    const price = product.prices.find(
      (p) => p.active && p.recurring?.interval === interval
    );
    return price || null;
  };

  const formatPrice = (amount: number, currency: string) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(amount / 100);
  };

  const handleSelectPlan = (tierName: string) => {
    const price = getProductPrice(tierName, selectedInterval);
    if (price) {
      checkoutMutation.mutate(price.id);
    }
  };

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
    if (user.tier === 4) return { label: "DarkStarVerified", votes: 3, color: "from-amber-500 to-yellow-500" };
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
            <Zap className="w-5 h-5 text-pink-400" />
            <h2 className="text-lg font-bold">Choose Your Tier</h2>
          </div>

          <div className="flex justify-center gap-2 mb-4">
            <Button
              variant={selectedInterval === "month" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedInterval("month")}
              className={cn(
                selectedInterval === "month" 
                  ? "bg-gradient-to-r from-pink-500 to-purple-500" 
                  : "border-pink-500/30 text-white"
              )}
              data-testid="button-pride-monthly"
            >
              Monthly
            </Button>
            <Button
              variant={selectedInterval === "year" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedInterval("year")}
              className={cn(
                selectedInterval === "year" 
                  ? "bg-gradient-to-r from-pink-500 to-purple-500" 
                  : "border-pink-500/30 text-white"
              )}
              data-testid="button-pride-yearly"
            >
              Yearly
              <span className="ml-1 text-xs bg-yellow-500 text-black px-1.5 py-0.5 rounded-full">Save 17%</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {TIER_CONFIG.map((tier, index) => {
              const price = tier.tier > 1 ? getProductPrice(tier.name, selectedInterval) : null;
              const displayPrice = price
                ? formatPrice(price.unit_amount, price.currency)
                : tier.price || "Free";
              const isCurrent = user?.tier === tier.tier;

              return (
                <motion.div
                  key={tier.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card
                    className={cn(
                      "relative h-full border backdrop-blur-md overflow-hidden flex flex-col",
                      tier.border,
                      `bg-gradient-to-b ${tier.gradient}`,
                      isCurrent && "ring-2 ring-pink-500"
                    )}
                    data-testid={`card-pride-tier-${tier.tier}`}
                  >
                    {tier.popular && (
                      <div className="absolute top-0 right-0 bg-gradient-to-r from-pink-500 to-purple-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
                        POPULAR
                      </div>
                    )}
                    {tier.exclusive && (
                      <div className="absolute top-0 right-0 bg-gradient-to-r from-yellow-500 to-orange-500 text-black text-xs font-bold px-3 py-1 rounded-bl-lg flex items-center gap-1">
                        <Star className="w-3 h-3 fill-black" /> ELITE
                      </div>
                    )}
                    {isCurrent && (
                      <div className="absolute top-0 left-0 bg-pink-500 text-white text-xs font-bold px-3 py-1 rounded-br-lg">
                        CURRENT
                      </div>
                    )}

                    <CardHeader className="pb-2 pt-6">
                      <h3 className={cn(
                        "text-xl font-display font-bold",
                        tier.exclusive ? "text-yellow-400" : "text-white"
                      )}>
                        {tier.name}
                      </h3>
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-bold">{displayPrice}</span>
                        {tier.tier > 1 && (
                          <span className="text-gray-400 text-sm">/{selectedInterval}</span>
                        )}
                      </div>
                      <p className="text-sm text-gray-300 italic">{tier.description}</p>
                    </CardHeader>

                    <CardContent className="space-y-2 flex-grow">
                      <ul className="space-y-2">
                        {tier.features.map((feature) => (
                          <li key={feature} className="flex items-start gap-2 text-sm text-gray-200">
                            <Check className={cn(
                              "w-4 h-4 shrink-0 mt-0.5",
                              tier.exclusive ? "text-yellow-400" : "text-pink-400"
                            )} />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </CardContent>

                    <CardFooter className="pt-4">
                      {tier.tier === 1 ? (
                        <Button
                          className="w-full h-10"
                          variant="outline"
                          disabled={isCurrent}
                          data-testid={`button-pride-select-tier-${tier.tier}`}
                        >
                          {isCurrent ? "CURRENT" : "FREE"}
                        </Button>
                      ) : (
                        <Button
                          className={cn(
                            "w-full h-10",
                            tier.exclusive
                              ? "bg-gradient-to-r from-yellow-500 to-orange-500 text-black hover:from-yellow-600 hover:to-orange-600"
                              : "bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
                          )}
                          disabled={isCurrent || checkoutMutation.isPending || !price}
                          onClick={() => handleSelectPlan(tier.name)}
                          data-testid={`button-pride-select-tier-${tier.tier}`}
                        >
                          {checkoutMutation.isPending ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : isCurrent ? (
                            "CURRENT"
                          ) : (
                            "UPGRADE"
                          )}
                        </Button>
                      )}
                    </CardFooter>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </section>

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
