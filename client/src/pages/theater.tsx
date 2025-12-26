import { motion } from "framer-motion";
import { Users, Clock, Star, Video } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function Theater() {
  const rooms = [
    {
      name: "VIP Lounge",
      members: 24,
      description: "Exclusive verified member chat. Post videos in chat or take turns streaming live to the theater.",
      icon: Star,
    },
    {
      name: "Hot Takes",
      members: 156,
      description: "Real and unfiltered community discussions with video chat and live streaming.",
      icon: Users,
    },
    {
      name: "Late Night Chat",
      members: 89,
      description: "After hours hangout for night owls. Share videos and go live with your vibe.",
      icon: Clock,
    },
  ];

  return (
    <div className="min-h-screen bg-black text-white font-sans">
      <header className="border-b border-white/5 backdrop-blur-md bg-black/50 sticky top-0 z-20">
        <div className="container mx-auto px-4 py-6 flex items-center justify-between">
          <Link href="/app">
            <Button variant="ghost" size="sm" className="text-gray-400">
              ← Back
            </Button>
          </Link>
          <h1 className="font-display font-bold text-xl tracking-tighter">THEATER</h1>
          <div className="w-10" />
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl font-display font-black uppercase mb-4">
            Community <span className="text-primary">Theater</span>
          </h2>
          <p className="text-gray-400 text-lg">
            Join chat rooms, post videos, or stream live to the theater for all to see
          </p>
          <div className="mt-6 flex items-center justify-center gap-4 text-sm text-gray-300">
            <div className="flex items-center gap-2">
              <Video className="w-4 h-4 text-primary" />
              Post videos in chat
            </div>
            <div className="w-1 h-1 bg-gray-600 rounded-full" />
            <div className="flex items-center gap-2">
              <Video className="w-4 h-4 text-accent" />
              Take turns streaming live
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {rooms.map((room, index) => {
            const Icon = room.icon;
            return (
              <motion.div
                key={room.name}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="bg-gradient-to-b from-primary/10 to-black border-primary/30 hover:border-primary/60 transition-colors cursor-pointer h-full">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-bold">{room.name}</h3>
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-gray-400">{room.description}</p>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Users className="w-4 h-4" />
                      <span>{room.members} members online</span>
                    </div>
                    <Button className="w-full bg-primary hover:bg-primary/80">
                      Enter Room
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
