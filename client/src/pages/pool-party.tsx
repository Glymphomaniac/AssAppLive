import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { ChevronLeft, Plus, Users, Calendar, MapPin, Flame, Lock, Waves } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { format } from "date-fns";
import type { PoolEvent } from "@shared/schema";
import poolBg from "@assets/generated_images/luxury_nighttime_rooftop_pool.png";

export default function PoolParty() {
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newEvent, setNewEvent] = useState({
    name: "",
    description: "",
    location: "",
    eventDate: "",
    maxAttendees: 100,
    isPrivate: false,
  });

  const { data: events = [], isLoading } = useQuery<PoolEvent[]>({
    queryKey: ["/api/pool/events"],
  });

  const createEventMutation = useMutation({
    mutationFn: async (eventData: typeof newEvent) => {
      return apiRequest("POST", "/api/pool/events", eventData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pool/events"] });
      setIsCreateOpen(false);
      setNewEvent({ name: "", description: "", location: "", eventDate: "", maxAttendees: 100, isPrivate: false });
    },
  });

  const handleCreateEvent = () => {
    if (newEvent.name.trim() && newEvent.eventDate) {
      createEventMutation.mutate(newEvent);
    }
  };

  const upcomingEvents = events.filter(e => new Date(e.eventDate) >= new Date());
  const pastEvents = events.filter(e => new Date(e.eventDate) < new Date());

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Luxury Pool Background */}
      <div 
        className="fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${poolBg})` }}
      />
      <div className="fixed inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black pointer-events-none" />
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-cyan-400/30"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.2, 0.5, 0.2],
            }}
            transition={{
              duration: 4 + Math.random() * 2,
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
          <Waves className="w-5 h-5 text-cyan-400" />
          <span className="font-display font-bold text-xl tracking-tighter">POOL PARTY</span>
        </div>
        {isAuthenticated && (
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10" data-testid="button-create-event">
                <Plus className="w-4 h-4 mr-1" />
                Create Event
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-black/95 border-white/10">
              <DialogHeader>
                <DialogTitle className="font-display text-xl flex items-center gap-2">
                  <Waves className="w-5 h-5 text-cyan-400" /> Create Pool Party
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>Event Name</Label>
                  <Input
                    value={newEvent.name}
                    onChange={(e) => setNewEvent({ ...newEvent, name: e.target.value })}
                    placeholder="Midnight Splash Bash"
                    className="bg-white/5 border-white/10"
                    data-testid="input-event-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={newEvent.description}
                    onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                    placeholder="Get ready to make waves..."
                    className="bg-white/5 border-white/10"
                    data-testid="input-event-description"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Location</Label>
                  <Input
                    value={newEvent.location}
                    onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                    placeholder="Rooftop Pool, Downtown"
                    className="bg-white/5 border-white/10"
                    data-testid="input-event-location"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Date & Time</Label>
                  <Input
                    type="datetime-local"
                    value={newEvent.eventDate}
                    onChange={(e) => setNewEvent({ ...newEvent, eventDate: e.target.value })}
                    className="bg-white/5 border-white/10"
                    data-testid="input-event-date"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Max Attendees</Label>
                  <Input
                    type="number"
                    value={newEvent.maxAttendees}
                    onChange={(e) => setNewEvent({ ...newEvent, maxAttendees: parseInt(e.target.value) || 100 })}
                    min={1}
                    max={1000}
                    className="bg-white/5 border-white/10"
                    data-testid="input-max-attendees"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Private Event</Label>
                  <Switch
                    checked={newEvent.isPrivate}
                    onCheckedChange={(v) => setNewEvent({ ...newEvent, isPrivate: v })}
                    data-testid="switch-private"
                  />
                </div>
                <Button
                  onClick={handleCreateEvent}
                  disabled={!newEvent.name.trim() || !newEvent.eventDate || createEventMutation.isPending}
                  className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
                  data-testid="button-submit-event"
                >
                  {createEventMutation.isPending ? "Creating..." : "Create Event"}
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
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">Pool Party</span>
          </h1>
          <p className="text-gray-400 max-w-lg mx-auto">
            Make a splash. Vote on the hottest attendees.
          </p>
        </motion.div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : events.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <Waves className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No pool parties yet</p>
            {isAuthenticated && (
              <p className="text-gray-600 text-sm mt-2">Be the first to throw one!</p>
            )}
          </motion.div>
        ) : (
          <div className="space-y-8">
            {upcomingEvents.length > 0 && (
              <section>
                <h2 className="text-xl font-display font-bold mb-4 text-cyan-400">Upcoming Events</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {upcomingEvents.map((event, index) => (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Link href={`/pool/${event.id}`}>
                        <Card
                          className="bg-card/30 border-white/5 hover:border-cyan-500/50 transition-all cursor-pointer group overflow-hidden"
                          data-testid={`card-event-${event.id}`}
                        >
                          <div className="h-32 bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center relative">
                            <Waves className="w-12 h-12 text-white/80 transform group-hover:scale-110 transition-transform" />
                            {event.isPrivate && (
                              <div className="absolute top-2 left-2">
                                <Lock className="w-4 h-4 text-white/70" />
                              </div>
                            )}
                            <div className="absolute top-2 right-2 bg-cyan-600 text-white text-xs font-bold px-2 py-1 rounded">
                              {format(new Date(event.eventDate), "MMM d")}
                            </div>
                          </div>
                          <CardContent className="p-4 space-y-2">
                            <h3 className="font-display font-bold text-lg truncate group-hover:text-cyan-400 transition-colors" data-testid={`text-event-name-${event.id}`}>
                              {event.name}
                            </h3>
                            {event.location && (
                              <p className="text-sm text-gray-400 truncate flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {event.location}
                              </p>
                            )}
                            {event.description && (
                              <p className="text-sm text-gray-500 line-clamp-2">{event.description}</p>
                            )}
                            <div className="flex items-center justify-between pt-2 text-xs text-gray-500">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {format(new Date(event.eventDate), "h:mm a")}
                              </span>
                              <span className="flex items-center gap-1">
                                <Users className="w-3 h-3" />
                                {event.maxAttendees} max
                              </span>
                            </div>
                          </CardContent>
                        </Card>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {pastEvents.length > 0 && (
              <section>
                <h2 className="text-xl font-display font-bold mb-4 text-gray-500">Past Events</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 opacity-60">
                  {pastEvents.map((event, index) => (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Link href={`/pool/${event.id}`}>
                        <Card
                          className="bg-card/20 border-white/5 hover:border-gray-500/50 transition-all cursor-pointer group overflow-hidden"
                          data-testid={`card-event-${event.id}`}
                        >
                          <div className="h-24 bg-gradient-to-br from-gray-600 to-gray-700 flex items-center justify-center relative">
                            <Waves className="w-8 h-8 text-white/50" />
                          </div>
                          <CardContent className="p-4 space-y-1">
                            <h3 className="font-display font-bold truncate text-gray-400" data-testid={`text-event-name-${event.id}`}>
                              {event.name}
                            </h3>
                            <p className="text-xs text-gray-600">
                              {format(new Date(event.eventDate), "MMM d, yyyy")}
                            </p>
                          </CardContent>
                        </Card>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
