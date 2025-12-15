import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "wouter";
import { ChevronLeft, Calendar, MapPin, Users, Flame, Snowflake, Check, X, HelpCircle, Waves, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { format } from "date-fns";
import type { PoolEvent as PoolEventType, PoolAttendee, User } from "@shared/schema";
import { cn } from "@/lib/utils";

type AttendeeWithUser = PoolAttendee & { user: User };
type UserWithVotes = User & { hotVotes: number };

export default function PoolEvent() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated, user, isLoading } = useAuth();
  const queryClient = useQueryClient();

  const { data: event, isLoading: eventLoading } = useQuery<PoolEventType>({
    queryKey: [`/api/pool/events/${id}`],
  });

  const { data: attendees = [] } = useQuery<AttendeeWithUser[]>({
    queryKey: [`/api/pool/events/${id}/attendees`],
  });

  const { data: hotList = [] } = useQuery<UserWithVotes[]>({
    queryKey: [`/api/pool/events/${id}/hotlist`],
    refetchInterval: 10000,
  });

  const attendMutation = useMutation({
    mutationFn: async (status: string) => {
      return apiRequest("POST", `/api/pool/events/${id}/attend`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/pool/events/${id}/attendees`] });
    },
  });

  const voteMutation = useMutation({
    mutationFn: async ({ targetId, voteType }: { targetId: string; voteType: string }) => {
      return apiRequest("POST", `/api/pool/events/${id}/vote`, { targetId, voteType });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/pool/events/${id}/hotlist`] });
    },
  });

  const myAttendance = attendees.find(a => a.userId === user?.id);
  const goingCount = attendees.filter(a => a.status === "going").length;
  const maybeCount = attendees.filter(a => a.status === "maybe").length;
  
  // Tier restrictions only apply to authenticated tier 1 users (Just the Taint members)
  // Unauthenticated visitors and higher tier users get full access
  const isTier1Member = isAuthenticated && user?.tier === 1;
  const canViewAttendees = isLoading || !isTier1Member;

  if (eventLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-white">
        <div className="text-center">
          <p className="text-xl mb-4">Event not found</p>
          <Link href="/pool">
            <Button variant="outline">Back to Pool Party</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isPast = new Date(event.eventDate) < new Date();

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="fixed inset-0 bg-gradient-to-b from-cyan-900/20 via-blue-900/10 to-black pointer-events-none" />

      <header className="relative z-20 flex items-center justify-between p-4 border-b border-white/5 backdrop-blur-md bg-black/50 sticky top-0">
        <Link href="/pool">
          <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white" data-testid="button-back">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
        </Link>
        <div className="flex items-center gap-2">
          <Waves className="w-5 h-5 text-cyan-400" />
          <span className="font-display font-bold">EVENT</span>
        </div>
        <div className="w-16" />
      </header>

      <main className="relative z-10 container mx-auto px-4 py-8 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="h-48 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center mb-6">
            <Waves className="w-20 h-20 text-white/80" />
          </div>

          <h1 className="text-3xl font-display font-black mb-2" data-testid="text-event-name">
            {event.name}
          </h1>

          <div className="flex flex-wrap gap-4 text-gray-400 mb-4">
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span>{format(new Date(event.eventDate), "EEEE, MMMM d, yyyy 'at' h:mm a")}</span>
            </div>
            {event.location && (
              <div className="flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                <span>{event.location}</span>
              </div>
            )}
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              <span>{goingCount} going, {maybeCount} maybe</span>
            </div>
          </div>

          {event.description && (
            <p className="text-gray-300 mb-6">{event.description}</p>
          )}

          {isAuthenticated && !isPast && (
            <div className="flex gap-2 mb-8">
              <Button
                onClick={() => attendMutation.mutate("going")}
                disabled={attendMutation.isPending}
                variant={myAttendance?.status === "going" ? "default" : "outline"}
                className={cn(
                  myAttendance?.status === "going"
                    ? "bg-cyan-600 hover:bg-cyan-700"
                    : "border-cyan-500/50 text-cyan-400"
                )}
                data-testid="button-going"
              >
                <Check className="w-4 h-4 mr-1" />
                Going
              </Button>
              <Button
                onClick={() => attendMutation.mutate("maybe")}
                disabled={attendMutation.isPending}
                variant={myAttendance?.status === "maybe" ? "default" : "outline"}
                className={cn(
                  myAttendance?.status === "maybe"
                    ? "bg-yellow-600 hover:bg-yellow-700"
                    : "border-yellow-500/50 text-yellow-400"
                )}
                data-testid="button-maybe"
              >
                <HelpCircle className="w-4 h-4 mr-1" />
                Maybe
              </Button>
              <Button
                onClick={() => attendMutation.mutate("not_going")}
                disabled={attendMutation.isPending}
                variant={myAttendance?.status === "not_going" ? "default" : "outline"}
                className={cn(
                  myAttendance?.status === "not_going"
                    ? "bg-gray-600 hover:bg-gray-700"
                    : "border-gray-500/50 text-gray-400"
                )}
                data-testid="button-not-going"
              >
                <X className="w-4 h-4 mr-1" />
                Can't Go
              </Button>
            </div>
          )}
        </motion.div>

        {hotList.length > 0 && (
          <section className="mb-8">
            <h2 className="text-xl font-display font-bold mb-4 flex items-center gap-2">
              <Flame className="w-5 h-5 text-orange-500" />
              Hot List
            </h2>
            {!canViewAttendees ? (
              <Card className="bg-card/30 border-white/5">
                <CardContent className="p-8 text-center">
                  <Lock className="w-12 h-12 mx-auto mb-4 text-amber-400 opacity-50" />
                  <p className="text-gray-400 mb-2">Hot List is locked for Just the Taint members</p>
                  <Link href="/app">
                    <Button variant="outline" className="border-primary text-primary hover:bg-primary/10" data-testid="button-upgrade-hotlist">
                      Upgrade to View
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {hotList.map((person, index) => (
                  <motion.div
                    key={person.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="bg-card/30 border-white/5 overflow-hidden">
                      <CardContent className="p-4 text-center">
                        <div className="relative inline-block mb-2">
                          <Avatar className="w-16 h-16 mx-auto">
                            <AvatarImage src={person.profileImageUrl || undefined} />
                            <AvatarFallback className="bg-gradient-to-br from-cyan-500 to-blue-600 text-white">
                              {person.firstName?.[0] || "?"}
                            </AvatarFallback>
                          </Avatar>
                          {index < 3 && (
                            <div className={cn(
                              "absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold",
                              index === 0 ? "bg-yellow-500" : index === 1 ? "bg-gray-400" : "bg-orange-600"
                            )}>
                              {index + 1}
                            </div>
                          )}
                        </div>
                        <p className="font-bold truncate text-sm">
                          {person.firstName || "Anonymous"}
                        </p>
                        <p className="text-xs text-orange-400 flex items-center justify-center gap-1">
                          <Flame className="w-3 h-3" />
                          {person.hotVotes} votes
                        </p>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </section>
        )}

        <section>
          <h2 className="text-xl font-display font-bold mb-4 flex items-center gap-2">
            <Users className="w-5 h-5" />
            Attendees ({attendees.filter(a => a.status === "going").length})
          </h2>
          {!canViewAttendees ? (
            <Card className="bg-card/30 border-white/5">
              <CardContent className="p-8 text-center">
                <Lock className="w-12 h-12 mx-auto mb-4 text-amber-400 opacity-50" />
                <p className="text-gray-400 mb-2">Attendee list is locked for Just the Taint members</p>
                <Link href="/app">
                  <Button variant="outline" className="border-primary text-primary hover:bg-primary/10" data-testid="button-upgrade-attendees">
                    Upgrade to View
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : attendees.filter(a => a.status === "going").length === 0 ? (
            <p className="text-gray-500 text-center py-8">No confirmed attendees yet</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {attendees
                .filter(a => a.status === "going")
                .map((attendee, index) => (
                  <motion.div
                    key={attendee.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                  >
                    <Card className="bg-card/30 border-white/5 hover:border-cyan-500/30 transition-all">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-12 h-12">
                            <AvatarImage src={attendee.user.profileImageUrl || undefined} />
                            <AvatarFallback className="bg-gradient-to-br from-cyan-500 to-blue-600 text-white">
                              {attendee.user.firstName?.[0] || "?"}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold truncate text-sm">
                              {attendee.user.firstName || "Anonymous"}
                            </p>
                            {attendee.user.age && (
                              <p className="text-xs text-gray-500">{attendee.user.age} years</p>
                            )}
                          </div>
                        </div>
                        {isAuthenticated && attendee.userId !== user?.id && (
                          <div className="flex gap-2 mt-3">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => voteMutation.mutate({ targetId: attendee.userId, voteType: "hot" })}
                              disabled={voteMutation.isPending}
                              className="flex-1 text-orange-400 hover:bg-orange-500/20"
                              data-testid={`button-vote-hot-${attendee.userId}`}
                            >
                              <Flame className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => voteMutation.mutate({ targetId: attendee.userId, voteType: "not" })}
                              disabled={voteMutation.isPending}
                              className="flex-1 text-blue-400 hover:bg-blue-500/20"
                              data-testid={`button-vote-not-${attendee.userId}`}
                            >
                              <Snowflake className="w-4 h-4" />
                            </Button>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
