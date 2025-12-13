import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { ChevronLeft, Send, Users, Video, MessageCircle, Wifi, WifiOff, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import type { TheaterRoom, TheaterMessage } from "@shared/schema";

interface ChatMessage {
  userId?: string;
  userName?: string;
  content: string;
  timestamp: string;
}

interface RoomUser {
  userId?: string;
  userName?: string;
}

const userColors = [
  "text-pink-400",
  "text-purple-400",
  "text-blue-400",
  "text-cyan-400",
  "text-green-400",
  "text-yellow-400",
  "text-orange-400",
  "text-red-400",
];

function getUserColor(userId: string): string {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  return userColors[Math.abs(hash) % userColors.length];
}

export default function TheaterRoomPage() {
  const params = useParams<{ id: string }>();
  const roomId = parseInt(params.id || "0");
  const { isAuthenticated, user } = useAuth();
  
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [users, setUsers] = useState<RoomUser[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [showUserList, setShowUserList] = useState(false);
  
  const wsRef = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: room, isLoading: roomLoading } = useQuery<TheaterRoom>({
    queryKey: [`/api/theater/rooms/${roomId}`],
    enabled: roomId > 0,
  });

  const { data: initialMessages = [] } = useQuery<TheaterMessage[]>({
    queryKey: [`/api/theater/rooms/${roomId}/messages`],
    enabled: roomId > 0,
  });

  useEffect(() => {
    if (initialMessages.length > 0) {
      const formatted = initialMessages.reverse().map((m) => ({
        userId: m.userId,
        userName: m.userId?.slice(0, 8) || "Guest",
        content: m.content,
        timestamp: m.createdAt?.toString() || new Date().toISOString(),
      }));
      setMessages(formatted);
    }
  }, [initialMessages]);

  const connectWebSocket = useCallback(() => {
    if (!roomId) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws/theater`);

    ws.onopen = () => {
      setIsConnected(true);
      ws.send(JSON.stringify({
        type: "join",
        roomId,
        userId: user?.id || "guest",
        userName: user?.firstName || user?.email?.split("@")[0] || "Guest",
      }));
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "chat") {
          setMessages((prev) => [...prev, {
            userId: data.userId,
            userName: data.userName,
            content: data.content,
            timestamp: data.timestamp,
          }]);
        } else if (data.type === "users") {
          setUsers(data.users);
        }
      } catch (e) {
        console.error("WebSocket message parse error:", e);
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    wsRef.current = ws;

    return () => {
      ws.close();
    };
  }, [roomId, user]);

  useEffect(() => {
    const cleanup = connectWebSocket();
    return () => {
      cleanup?.();
    };
  }, [connectWebSocket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = () => {
    if (!inputMessage.trim() || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;

    wsRef.current.send(JSON.stringify({
      type: "chat",
      content: inputMessage.trim(),
    }));

    setInputMessage("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const getEmbedUrl = (url: string): string | null => {
    if (!url) return null;
    
    const youtubeMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\s]+)/);
    if (youtubeMatch) {
      return `https://www.youtube.com/embed/${youtubeMatch[1]}?autoplay=1`;
    }

    const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
    if (vimeoMatch) {
      return `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`;
    }

    if (url.includes("embed") || url.endsWith(".mp4")) {
      return url;
    }

    return null;
  };

  if (roomLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="relative">
          <div className="w-12 h-12 border-2 border-purple-500/30 rounded-full" />
          <div className="absolute inset-0 w-12 h-12 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-6">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-600/20 to-pink-600/20 flex items-center justify-center">
          <Video className="w-10 h-10 text-gray-500" />
        </div>
        <p className="text-gray-400 text-xl font-display">Room not found</p>
        <Link href="/theater">
          <Button className="bg-gradient-to-r from-purple-600 to-pink-600" data-testid="button-back-to-theater">
            Back to Theater
          </Button>
        </Link>
      </div>
    );
  }

  const embedUrl = room.videoUrl ? getEmbedUrl(room.videoUrl) : null;

  return (
    <div className="h-screen bg-black text-white flex flex-col overflow-hidden">
      <header className="flex items-center justify-between px-4 py-3 border-b border-white/5 bg-black/90 backdrop-blur-xl z-20 shrink-0">
        <Link href="/theater">
          <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white" data-testid="button-back">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
        </Link>
        <div className="flex-1 text-center px-4">
          <h1 className="font-display font-bold text-lg truncate bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent" data-testid="text-room-title">
            {room.name}
          </h1>
          {room.videoTitle && (
            <p className="text-xs text-gray-500 truncate">{room.videoTitle}</p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <motion.div 
            className={cn(
              "flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-medium",
              isConnected 
                ? "bg-green-500/10 text-green-400 border border-green-500/20" 
                : "bg-red-500/10 text-red-400 border border-red-500/20"
            )}
            animate={{ opacity: isConnected ? 1 : [1, 0.5, 1] }}
            transition={{ duration: 1.5, repeat: isConnected ? 0 : Infinity }}
          >
            {isConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            {isConnected ? "Live" : "Connecting..."}
          </motion.div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowUserList(!showUserList)}
            className="relative text-gray-400 hover:text-white"
          >
            <Users className="w-4 h-4" />
            <span className="ml-1.5">{users.length}</span>
          </Button>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <div className="flex-1 bg-gradient-to-br from-gray-900 to-black relative min-h-[40vh] lg:min-h-0">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              className="absolute inset-0 w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title={room.videoTitle || room.name}
              data-testid="video-player"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center space-y-6">
                <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-purple-600/20 to-pink-600/20 flex items-center justify-center">
                  <Video className="w-12 h-12 text-gray-500" />
                </div>
                <div className="space-y-2">
                  <p className="text-gray-400 text-lg font-display">No video playing</p>
                  <p className="text-gray-600 text-sm">Hang out and chat while waiting for content</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="w-full lg:w-96 border-t lg:border-t-0 lg:border-l border-white/5 flex flex-col bg-black/80 backdrop-blur-sm h-[50vh] lg:h-auto">
          <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-purple-400" />
              <h2 className="font-display font-bold text-sm">Live Chat</h2>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-3 h-3 text-pink-400 animate-pulse" />
              <span className="text-xs text-gray-500">{messages.length}</span>
            </div>
          </div>

          <AnimatePresence>
            {showUserList && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="border-b border-white/5 overflow-hidden"
              >
                <div className="p-3 space-y-2 max-h-32 overflow-y-auto">
                  <p className="text-xs text-gray-500 font-medium">In this room:</p>
                  <div className="flex flex-wrap gap-2">
                    {users.map((u, i) => (
                      <span
                        key={i}
                        className={cn(
                          "text-xs px-2 py-1 rounded-full bg-white/5",
                          getUserColor(u.userId || "guest")
                        )}
                      >
                        {u.userName || "Guest"}
                      </span>
                    ))}
                    {users.length === 0 && (
                      <span className="text-xs text-gray-600">No one else here yet</span>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <ScrollArea className="flex-1">
            <div className="p-3 space-y-2">
              {messages.length === 0 && (
                <div className="text-center py-8">
                  <MessageCircle className="w-8 h-8 text-gray-700 mx-auto mb-2" />
                  <p className="text-gray-600 text-sm">No messages yet</p>
                  <p className="text-gray-700 text-xs mt-1">Be the first to say something!</p>
                </div>
              )}
              {messages.map((msg, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: msg.userId === user?.id ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  className={cn(
                    "rounded-xl px-3 py-2 text-sm max-w-[85%]",
                    msg.userId === user?.id 
                      ? "bg-gradient-to-r from-purple-600/40 to-pink-600/40 ml-auto" 
                      : "bg-white/5"
                  )}
                >
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={cn(
                      "font-bold text-xs",
                      msg.userId === user?.id ? "text-purple-300" : getUserColor(msg.userId || "guest")
                    )}>
                      {msg.userName || "Guest"}
                    </span>
                    <span className="text-[10px] text-gray-600">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  <p className="text-gray-100 break-words leading-relaxed" data-testid={`text-message-${index}`}>
                    {msg.content}
                  </p>
                </motion.div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          <div className="p-3 border-t border-white/5 shrink-0 bg-black/50">
            {!isAuthenticated ? (
              <div className="text-center py-2">
                <p className="text-gray-500 text-sm">Login to join the chat</p>
              </div>
            ) : (
              <div className="flex gap-2">
                <Input
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Say something..."
                  disabled={!isConnected}
                  className="bg-white/5 border-white/10 focus:border-purple-500/50 text-sm rounded-full px-4"
                  data-testid="input-chat-message"
                />
                <Button
                  onClick={sendMessage}
                  disabled={!isConnected || !inputMessage.trim()}
                  size="icon"
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 shrink-0 rounded-full"
                  data-testid="button-send-message"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
