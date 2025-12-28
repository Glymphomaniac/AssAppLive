import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Users, Clock, Star, Video, Send, ArrowLeft, User, Image, 
  Play, ThumbsUp, ThumbsDown, MessageCircle, Eye, Radio, Camera
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  mediaUrl?: string | null;
  mediaType?: string | null;
  createdAt: string;
  sender: {
    id: string;
    firstName: string | null;
    profileImageUrl: string | null;
    selfieImageUrl: string | null;
  };
}

interface LiveStream {
  id: string;
  hostName: string;
  hostImage: string | null;
  title: string;
  viewers: number;
  likes: number;
  isLive: boolean;
}

const mockLiveStreams: LiveStream[] = [
  { id: "1", hostName: "Alex", hostImage: null, title: "Late night vibes 🌙", viewers: 47, likes: 123, isLive: true },
  { id: "2", hostName: "Jordan", hostImage: null, title: "Just hanging out", viewers: 23, likes: 89, isLive: true },
];

export default function Theater() {
  const [activeTab, setActiveTab] = useState<"live" | "rooms">("live");
  const [selectedRoom, setSelectedRoom] = useState<TheaterRoom | null>(null);
  const [selectedStream, setSelectedStream] = useState<LiveStream | null>(null);
  const [messageInput, setMessageInput] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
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
    mutationFn: async ({ content, mediaUrl }: { content: string; mediaUrl?: string }) => {
      if (!selectedRoom) throw new Error("No room selected");
      const res = await fetch(`/api/theater/rooms/${selectedRoom.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ content, mediaUrl }),
      });
      if (!res.ok) throw new Error("Failed to send message");
      return res.json();
    },
    onSuccess: () => {
      setMessageInput("");
      setMediaUrl("");
      queryClient.invalidateQueries({ queryKey: ["/api/theater/messages", selectedRoom?.id] });
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() && !mediaUrl) return;
    sendMessageMutation.mutate({ content: messageInput.trim(), mediaUrl: mediaUrl || undefined });
  };

  // Live Stream View
  if (selectedStream) {
    return (
      <div className="min-h-screen bg-black text-white font-sans flex flex-col">
        <header className="border-b border-white/5 backdrop-blur-md bg-black/50 sticky top-0 z-20 p-4">
          <div className="flex items-center gap-4 max-w-4xl mx-auto">
            <Button variant="ghost" size="icon" onClick={() => setSelectedStream(null)} data-testid="button-back-live">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <Badge className="bg-red-600 animate-pulse">LIVE</Badge>
                <h1 className="font-display font-bold">{selectedStream.title}</h1>
              </div>
              <p className="text-xs text-gray-400">{selectedStream.hostName} • {selectedStream.viewers} watching</p>
            </div>
          </div>
        </header>

        <div className="flex-1 flex flex-col lg:flex-row">
          {/* Video Area */}
          <div className="flex-1 bg-gradient-to-b from-primary/20 to-black flex items-center justify-center min-h-[300px] lg:min-h-0">
            <div className="text-center space-y-4">
              <div className="w-32 h-32 mx-auto rounded-full bg-primary/30 flex items-center justify-center">
                <Video className="w-16 h-16 text-primary animate-pulse" />
              </div>
              <p className="text-gray-400">Live stream from {selectedStream.hostName}</p>
              <div className="flex items-center justify-center gap-6">
                <Button variant="ghost" className="text-green-500" data-testid="button-like-stream">
                  <ThumbsUp className="w-6 h-6 mr-2" />
                  {selectedStream.likes}
                </Button>
                <Button variant="ghost" className="text-red-500" data-testid="button-dislike-stream">
                  <ThumbsDown className="w-6 h-6" />
                </Button>
              </div>
            </div>
          </div>

          {/* Live Chat */}
          <div className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-white/10 flex flex-col">
            <div className="p-3 border-b border-white/10">
              <h3 className="font-bold flex items-center gap-2">
                <MessageCircle className="w-4 h-4" />
                Live Chat
              </h3>
            </div>
            <ScrollArea className="flex-1 p-3">
              <div className="space-y-3 text-sm">
                <div className="text-gray-500 text-center py-4">
                  Chat messages will appear here...
                </div>
              </div>
            </ScrollArea>
            <form className="p-3 border-t border-white/10 flex gap-2">
              <Input placeholder="Say something..." className="bg-white/5 border-white/10" />
              <Button size="icon" className="bg-primary"><Send className="w-4 h-4" /></Button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Chat Room View
  if (selectedRoom) {
    return (
      <div className="min-h-screen bg-black text-white font-sans flex flex-col">
        <header className="border-b border-white/5 backdrop-blur-md bg-black/50 sticky top-0 z-20 p-4">
          <div className="flex items-center gap-4 max-w-2xl mx-auto">
            <Button variant="ghost" size="icon" onClick={() => setSelectedRoom(null)} data-testid="button-back-rooms">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="font-display font-bold text-lg">{selectedRoom.name}</h1>
              <p className="text-xs text-gray-400">{messages.length} messages</p>
            </div>
          </div>
        </header>

        <ScrollArea className="flex-1 p-4">
          <div className="max-w-2xl mx-auto space-y-4">
            {messagesLoading ? (
              <div className="text-center text-gray-400 py-8">Loading messages...</div>
            ) : messages.length === 0 ? (
              <div className="text-center text-gray-400 py-8">
                <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No messages yet. Start the conversation!</p>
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
                      {senderImage && <AvatarImage src={senderImage} />}
                      <AvatarFallback>{message.sender?.firstName?.[0] || "?"}</AvatarFallback>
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
                      {message.mediaUrl && (
                        <div className="mb-2">
                          {message.mediaType === "video" ? (
                            <video src={message.mediaUrl} controls className="max-w-full rounded-lg" />
                          ) : (
                            <img src={message.mediaUrl} alt="Shared media" className="max-w-full rounded-lg" />
                          )}
                        </div>
                      )}
                      {message.content && (
                        <div className={`rounded-2xl px-4 py-2 ${
                          isOwn ? "bg-primary text-white rounded-tr-none" : "bg-white/10 text-white rounded-tl-none"
                        }`}>
                          {message.content}
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        <div className="border-t border-white/5 p-4 bg-black/50 backdrop-blur-md">
          <form onSubmit={handleSendMessage} className="max-w-2xl mx-auto space-y-2">
            {mediaUrl && (
              <div className="flex items-center gap-2 p-2 bg-white/5 rounded-lg">
                <Image className="w-4 h-4 text-primary" />
                <span className="text-sm text-gray-400 truncate flex-1">{mediaUrl}</span>
                <Button type="button" variant="ghost" size="sm" onClick={() => setMediaUrl("")}>×</Button>
              </div>
            )}
            <div className="flex gap-2">
              <Input
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
                placeholder="Paste image/video URL..."
                className="bg-white/5 border-white/10 text-sm"
                data-testid="input-media-url"
              />
            </div>
            <div className="flex gap-2">
              <Input
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 bg-white/5 border-white/10"
                disabled={sendMessageMutation.isPending}
                data-testid="input-message"
              />
              <Button type="submit" disabled={(!messageInput.trim() && !mediaUrl) || sendMessageMutation.isPending} className="bg-primary" data-testid="button-send">
                <Send className="w-5 h-5" />
              </Button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Main Theater View
  return (
    <div className="min-h-screen bg-black text-white font-sans">
      <header className="border-b border-white/5 backdrop-blur-md bg-black/50 sticky top-0 z-20">
        <div className="container mx-auto px-4 py-6 flex items-center justify-between">
          <Link href="/radar">
            <Button variant="ghost" size="sm" className="text-gray-400" data-testid="button-back">← Back</Button>
          </Link>
          <h1 className="font-display font-bold text-xl tracking-tighter">THEATER</h1>
          <Button variant="outline" size="sm" className="border-red-500 text-red-500" data-testid="button-go-live">
            <Radio className="w-4 h-4 mr-2" />
            Go Live
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "live" | "rooms")} className="space-y-6">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 bg-white/5">
            <TabsTrigger value="live" className="data-[state=active]:bg-red-600">
              <Radio className="w-4 h-4 mr-2" />
              Live Now
            </TabsTrigger>
            <TabsTrigger value="rooms" className="data-[state=active]:bg-primary">
              <MessageCircle className="w-4 h-4 mr-2" />
              Chat Rooms
            </TabsTrigger>
          </TabsList>

          <TabsContent value="live" className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-display font-bold mb-2">Live Streams</h2>
              <p className="text-gray-400">Watch, vote, and comment on live broadcasts</p>
            </div>

            {mockLiveStreams.length === 0 ? (
              <div className="text-center py-12">
                <Video className="w-16 h-16 mx-auto mb-4 text-gray-600" />
                <p className="text-gray-400">No one is live right now</p>
                <Button className="mt-4 bg-red-600" data-testid="button-start-stream">
                  <Camera className="w-4 h-4 mr-2" />
                  Be the first to go live!
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {mockLiveStreams.map((stream) => (
                  <motion.div key={stream.id} whileHover={{ scale: 1.02 }}>
                    <Card 
                      className="bg-gradient-to-b from-red-600/20 to-black border-red-500/30 cursor-pointer hover:border-red-500/60 transition-colors"
                      onClick={() => setSelectedStream(stream)}
                      data-testid={`stream-card-${stream.id}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                          <div className="relative">
                            <div className="w-16 h-16 rounded-full bg-red-600/30 flex items-center justify-center">
                              <Video className="w-8 h-8 text-red-400" />
                            </div>
                            <Badge className="absolute -bottom-1 -right-1 bg-red-600 text-xs animate-pulse">LIVE</Badge>
                          </div>
                          <div className="flex-1">
                            <h3 className="font-bold">{stream.title}</h3>
                            <p className="text-sm text-gray-400">{stream.hostName}</p>
                            <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                              <span className="flex items-center gap-1">
                                <Eye className="w-3 h-3" /> {stream.viewers}
                              </span>
                              <span className="flex items-center gap-1">
                                <ThumbsUp className="w-3 h-3" /> {stream.likes}
                              </span>
                            </div>
                          </div>
                          <Button size="sm" className="bg-red-600">Watch</Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="rooms" className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-display font-bold mb-2">Chat Rooms</h2>
              <p className="text-gray-400">Share pics, videos, and chat with the community</p>
            </div>

            {roomsLoading ? (
              <div className="text-center text-gray-400">Loading rooms...</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {rooms.map((room) => (
                  <motion.div key={room.id} whileHover={{ scale: 1.02 }}>
                    <Card 
                      className="bg-gradient-to-b from-primary/20 to-black border-primary/30 cursor-pointer hover:border-primary/60 transition-colors h-full"
                      onClick={() => setSelectedRoom(room)}
                      data-testid={`room-card-${room.id}`}
                    >
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <h3 className="text-lg font-bold">{room.name}</h3>
                          <MessageCircle className="w-5 h-5 text-primary" />
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-gray-400 text-sm mb-4">{room.description}</p>
                        <Button className="w-full bg-primary">Enter Room</Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
