import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Check, Star, Zap, Shield, ChevronLeft, Loader2, CreditCard, Settings } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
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

interface Subscription {
  id: string;
  status: string;
  current_period_end: number;
  items: { data: { price: { id: string; product: string } }[] };
}

export default function SubscriptionPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedInterval, setSelectedInterval] = useState<"month" | "year">("month");

  const { data: productsData, isLoading: productsLoading } = useQuery<{ data: Product[] }>({
    queryKey: ["/api/stripe/products-with-prices"],
  });

  const { data: subscriptionData } = useQuery<{ subscription: Subscription | null }>({
    queryKey: ["/api/stripe/subscription"],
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

  const portalMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/stripe/portal", {});
      return res.json();
    },
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Portal Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const products = productsData?.data || [];
  const subscription = subscriptionData?.subscription;

  const tierConfig = [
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
      bg: "bg-card/50",
      border: "border-white/10",
      buttonVariant: "outline" as const,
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
      bg: "bg-gradient-to-b from-purple-900/20 to-black",
      border: "border-primary/50",
      buttonVariant: "default" as const,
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
      bg: "bg-black",
      border: "border-accent",
      buttonVariant: "default" as const,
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
        "Priority everything",
      ],
      bg: "bg-gradient-to-b from-amber-900/30 to-black",
      border: "border-amber-500",
      buttonVariant: "default" as const,
      exclusive: true,
      inviteOnly: true,
    },
  ];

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

  const isCurrentTier = (tier: number) => user?.tier === tier;

  const handleSelectPlan = (tierName: string) => {
    const price = getProductPrice(tierName, selectedInterval);
    if (price) {
      checkoutMutation.mutate(price.id);
    }
  };

  if (productsLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white font-sans overflow-x-hidden">
      <div className="fixed inset-0 z-0 bg-gradient-to-b from-purple-900/10 via-black to-black pointer-events-none" />

      <header className="relative z-20 flex items-center justify-between p-4 md:p-6 border-b border-white/5 backdrop-blur-md bg-black/50 sticky top-0">
        <Link href="/app">
          <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white" data-testid="link-back">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
        </Link>
        <div className="flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-primary" />
          <span className="font-display font-bold text-xl tracking-tighter">Subscription</span>
        </div>
        <div className="w-20" />
      </header>

      <main className="relative z-10 container mx-auto px-4 py-8 md:py-12 max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8 space-y-4"
        >
          <h1 className="text-4xl md:text-5xl font-display font-black uppercase italic tracking-tighter">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">Tier Up. </span>
            <span className="text-primary">Strip Down.</span>
          </h1>
          <p className="text-gray-400 text-lg font-heading max-w-2xl mx-auto">
            Unlock the full experience. Your current tier:{" "}
            <span className="text-primary font-bold">
              {user?.tier === 1 ? "Guest List" : user?.tier === 2 ? "Just The Taint" : "Just The Tip"}
            </span>
          </p>
        </motion.div>

        {subscription && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 bg-primary/10 border border-primary/30 rounded-xl p-4 text-center"
          >
            <div className="flex items-center justify-center gap-2 mb-2">
              <Check className="w-5 h-5 text-primary" />
              <span className="font-heading font-bold text-primary">Active Subscription</span>
            </div>
            <p className="text-gray-300 text-sm mb-3">
              Status: <span className="capitalize">{subscription.status}</span>
              {" • "}
              Renews: {new Date(subscription.current_period_end * 1000).toLocaleDateString()}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => portalMutation.mutate()}
              disabled={portalMutation.isPending}
              className="border-primary/50 text-primary hover:bg-primary/10"
              data-testid="button-manage-subscription"
            >
              {portalMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Settings className="w-4 h-4 mr-2" />
              )}
              Manage Subscription
            </Button>
          </motion.div>
        )}

        <div className="flex justify-center gap-2 mb-8">
          <Button
            variant={selectedInterval === "month" ? "default" : "outline"}
            onClick={() => setSelectedInterval("month")}
            className={cn(
              "font-heading",
              selectedInterval === "month" ? "bg-primary" : "border-white/20"
            )}
            data-testid="button-monthly"
          >
            Monthly
          </Button>
          <Button
            variant={selectedInterval === "year" ? "default" : "outline"}
            onClick={() => setSelectedInterval("year")}
            className={cn(
              "font-heading",
              selectedInterval === "year" ? "bg-primary" : "border-white/20"
            )}
            data-testid="button-yearly"
          >
            Yearly
            <span className="ml-2 text-xs bg-accent text-black px-2 py-0.5 rounded-full">Save 17%</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {tierConfig.map((tier, index) => {
            const price = tier.tier > 1 ? getProductPrice(tier.name, selectedInterval) : null;
            const displayPrice = price
              ? formatPrice(price.unit_amount, price.currency)
              : tier.price || "Free";
            const isCurrent = isCurrentTier(tier.tier);

            return (
              <motion.div
                key={tier.name}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5 }}
              >
                <Card
                  className={cn(
                    "relative h-full border backdrop-blur-sm overflow-hidden flex flex-col",
                    tier.border,
                    tier.bg,
                    isCurrent && "ring-2 ring-primary"
                  )}
                  data-testid={`card-tier-${tier.tier}`}
                >
                  {tier.popular && (
                    <div className="absolute top-0 right-0 bg-primary text-white text-xs font-bold px-3 py-1 rounded-bl-lg font-heading">
                      MOST POPULAR
                    </div>
                  )}
                  {tier.exclusive && (
                    <div className="absolute top-0 right-0 bg-accent text-black text-xs font-bold px-3 py-1 rounded-bl-lg font-heading flex items-center gap-1">
                      <Star className="w-3 h-3 fill-black" /> EXCLUSIVE
                    </div>
                  )}
                  {isCurrent && (
                    <div className="absolute top-0 left-0 bg-primary text-white text-xs font-bold px-3 py-1 rounded-br-lg font-heading">
                      CURRENT
                    </div>
                  )}

                  <CardHeader className="pb-2">
                    <h3
                      className={cn(
                        "text-2xl font-display font-bold",
                        tier.exclusive ? "text-accent" : "text-white"
                      )}
                    >
                      {tier.name}
                    </h3>
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold">{displayPrice}</span>
                      {tier.tier > 1 && (
                        <span className="text-gray-400 text-sm">/{selectedInterval}</span>
                      )}
                    </div>
                    <p className="text-sm text-gray-400 italic">{tier.description}</p>
                  </CardHeader>

                  <CardContent className="space-y-4 pt-6 flex-grow">
                    <ul className="space-y-3">
                      {tier.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-3 text-sm text-gray-300">
                          <Check
                            className={cn(
                              "w-5 h-5 shrink-0",
                              tier.exclusive ? "text-accent" : "text-primary"
                            )}
                          />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </CardContent>

                  <CardFooter className="pt-6">
                    {tier.tier === 1 ? (
                      <Button
                        className="w-full font-heading font-bold tracking-wide h-12"
                        variant="outline"
                        disabled={isCurrent}
                        data-testid={`button-select-tier-${tier.tier}`}
                      >
                        {isCurrent ? "CURRENT PLAN" : "FREE FOREVER"}
                      </Button>
                    ) : (
                      <Button
                        className={cn(
                          "w-full font-heading font-bold tracking-wide h-12",
                          tier.exclusive
                            ? "bg-accent text-black hover:bg-accent/80"
                            : tier.popular
                            ? "bg-primary text-white hover:bg-primary/80 box-glow"
                            : "hover:bg-white/10 text-white"
                        )}
                        variant={tier.buttonVariant === "ghost" ? "default" : tier.buttonVariant}
                        disabled={isCurrent || checkoutMutation.isPending || !price}
                        onClick={() => handleSelectPlan(tier.name)}
                        data-testid={`button-select-tier-${tier.tier}`}
                      >
                        {checkoutMutation.isPending ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : isCurrent ? (
                          "CURRENT PLAN"
                        ) : (
                          "UPGRADE NOW"
                        )}
                      </Button>
                    )}
                  </CardFooter>

                  {tier.exclusive && (
                    <div className="absolute -inset-1 bg-accent/20 blur-xl -z-10 pointer-events-none" />
                  )}
                </Card>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12 text-center text-gray-500 text-sm"
        >
          <div className="flex items-center justify-center gap-2 mb-2">
            <Shield className="w-4 h-4" />
            <span>Secure payments powered by Stripe</span>
          </div>
          <p>Cancel anytime. No hidden fees.</p>
        </motion.div>
      </main>
    </div>
  );
}
