import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Users, Clock, Star, Video, Send, ArrowLeft, User } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

interface TheaterRoom {
  id: number;
  name: string;
  description: string | null;
  icon: string | null;
}

interface TheaterMessage {
  id: number;
  roomId: number;
  senderId: string;
  content: string;
  createdAt: string;
  sender: {
    id: string;
    firstName: string | null;
    profileImageUrl: string | null;
    selfieImageUrl: string | null;
  };
}

const iconMap: Record<string, React.ElementType> = {
  star: Star,
  users: Users,
  clock: Clock,
};

export default function Theater() {
  const [selectedRoom, setSelectedRoom] = useState<TheaterRoom | null>(null);
  const [messageInput, setMessageInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: rooms = [], isLoading: roomsLoading } = useQuery({
    queryKey: ["/api/theater/rooms"],
    queryFn: async () => {
      const res = await fetch("/api/theater/rooms", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch rooms");
      return res.json() as Promise<TheaterRoom[]>;
    },
  });

  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ["/api/theater/messages", selectedRoom?.id],
    queryFn: async () => {
      if (!selectedRoom) return [];
      const res = await fetch(`/api/theater/rooms/${selectedRoom.id}/messages`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch messages");
      return res.json() as Promise<TheaterMessage[]>;
    },
    enabled: !!selectedRoom,
    refetchInterval: 3000,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      if (!selectedRoom) throw new Error("No room selected");
      const res = await fetch(`/api/theater/rooms/${selectedRoom.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ content }),
      });
      if (!res.ok) throw new Error("Failed to send message");
      return res.json();
    },
    onSuccess: () => {
      setMessageInput("");
      queryClient.invalidateQueries({ queryKey: ["/api/theater/messages", selectedRoom?.id] });
    },
    onError: () => {
      toast({ title: "Failed to send message", variant: "destructive" });
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim()) return;
    sendMessageMutation.mutate(messageInput.trim());
  };

  if (selectedRoom) {
    return (
      <div className="min-h-screen bg-black text-white font-sans flex flex-col">
        {/* Chat Header */}
        <header className="border-b border-white/5 backdrop-blur-md bg-black/50 sticky top-0 z-20 p-4">
          <div className="flex items-center gap-4 max-w-2xl mx-auto">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setSelectedRoom(null)}
              data-testid="button-back-rooms"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="font-display font-bold text-lg" data-testid="text-room-name">{selectedRoom.name}</h1>
              <p className="text-xs text-gray-400">{messages.length} messages</p>
            </div>
          </div>
        </header>

        {/* Messages */}
        <ScrollArea className="flex-1 p-4">
          <div className="max-w-2xl mx-auto space-y-4">
            {messagesLoading ? (
              <div className="text-center text-gray-400 py-8">Loading messages...</div>
            ) : messages.length === 0 ? (
              <div className="text-center text-gray-400 py-8">
                <Video className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No messages yet. Be the first to say something!</p>
              </div>
            ) : (
              messages.map((message) => {
                const isOwn = message.senderId === user?.id;
                const senderImage = message.sender?.profileImageUrl || message.sender?.selfieImageUrl;
                return (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-3 ${isOwn ? "flex-row-reverse" : ""}`}
                    data-testid={`message-${message.id}`}
                  >
                    <Avatar className="w-10 h-10 flex-shrink-0">
                      {senderImage ? (
                        <AvatarImage src={senderImage} />
                      ) : null}
                      <AvatarFallback>
                        {message.sender?.firstName?.[0] || "?"}
                      </AvatarFallback>
                    </Avatar>
                    <div className={`max-w-[70%] ${isOwn ? "text-right" : ""}`}>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-gray-300">
                          {message.sender?.firstName || "Anonymous"}
                        </span>
                        <span className="text-xs text-gray-500">
                          {new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                      <div className={`rounded-2xl px-4 py-2 ${
                        isOwn 
                          ? "bg-primary text-white rounded-tr-none" 
                          : "bg-white/10 text-white rounded-tl-none"
                      }`}>
                        {message.content}
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Message Input */}
        <div className="border-t border-white/5 p-4 bg-black/50 backdrop-blur-md">
          <form onSubmit={handleSendMessage} className="max-w-2xl mx-auto flex gap-2">
            <Input
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 bg-white/5 border-white/10"
              disabled={sendMessageMutation.isPending}
              data-testid="input-message"
            />
            <Button 
              type="submit" 
              disabled={!messageInput.trim() || sendMessageMutation.isPending}
              className="bg-primary hover:bg-primary/80"
              data-testid="button-send"
            >
              <Send className="w-5 h-5" />
            </Button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white font-sans">
      <header className="border-b border-white/5 backdrop-blur-md bg-black/50 sticky top-0 z-20">
        <div className="container mx-auto px-4 py-6 flex items-center justify-between">
          <Link href="/radar">
            <Button variant="ghost" size="sm" className="text-gray-400" data-testid="button-back">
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
            Join chat rooms and connect with the community
          </p>
          <div className="mt-6 flex items-center justify-center gap-4 text-sm text-gray-300">
            <div className="flex items-center gap-2">
              <Video className="w-4 h-4 text-primary" />
              Real-time chat
            </div>
            <div className="w-1 h-1 bg-gray-600 rounded-full" />
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-accent" />
              Community rooms
            </div>
          </div>
        </motion.div>

        {roomsLoading ? (
          <div className="text-center text-gray-400">
            <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
            Loading rooms...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {rooms.map((room, index) => {
              const Icon = iconMap[room.icon || "users"] || Users;
              return (
                <motion.div
                  key={room.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card 
                    className="bg-gradient-to-b from-primary/10 to-black border-primary/30 hover:border-primary/60 transition-colors cursor-pointer h-full"
                    onClick={() => setSelectedRoom(room)}
                    data-testid={`room-card-${room.id}`}
                  >
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <h3 className="text-xl font-bold">{room.name}</h3>
                        <Icon className="w-5 h-5 text-primary" />
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-gray-400">{room.description}</p>
                      <Button 
                        className="w-full bg-primary hover:bg-primary/80"
                        data-testid={`button-enter-${room.id}`}
                      >
                        Enter Room
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
