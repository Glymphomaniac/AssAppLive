import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { ChevronLeft, Send, Users, Video, Volume2, VolumeX, Smile } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/hooks/useAuth";
import { useTheaterSounds } from "@/hooks/useTheaterSounds";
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

export default function TheaterRoomPage() {
  const params = useParams<{ id: string }>();
  const roomId = parseInt(params.id || "0");
  const { isAuthenticated, user } = useAuth();
  
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [users, setUsers] = useState<RoomUser[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [soundMuted, setSoundMuted] = useState(true);
  const [showEmoji, setShowEmoji] = useState(false);
  
  const quickEmojis = ["😂", "🔥", "❤️", "👀", "😍", "🙌", "💀", "😈"];
  
  const wsRef = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const prevUsersCountRef = useRef(0);
  
  const { playNotification, playJoin, playLeave, playSend } = useTheaterSounds({ muted: soundMuted });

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
        userName: m.userId,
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
        userName: user?.firstName || user?.email || "Guest",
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
          if (data.userId !== user?.id) {
            playNotification();
          }
        } else if (data.type === "users") {
          const newCount = data.users.length;
          if (prevUsersCountRef.current > 0) {
            if (newCount > prevUsersCountRef.current) {
              playJoin();
            } else if (newCount < prevUsersCountRef.current) {
              playLeave();
            }
          }
          prevUsersCountRef.current = newCount;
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
  }, [roomId, user, playNotification, playJoin, playLeave]);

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

    playSend();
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
      return `https://www.youtube.com/embed/${youtubeMatch[1]}`;
    }

    const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
    if (vimeoMatch) {
      return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
    }

    if (url.includes("embed") || url.endsWith(".mp4")) {
      return url;
    }

    return null;
  };

  if (roomLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!room) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-4">
        <p className="text-gray-400">Room not found</p>
        <Link href="/theater">
          <Button variant="outline" data-testid="button-back-to-theater">Back to Theater</Button>
        </Link>
      </div>
    );
  }

  const embedUrl = room.videoUrl ? getEmbedUrl(room.videoUrl) : null;

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <header className="flex items-center justify-between p-4 border-b border-white/5 bg-black/80 backdrop-blur-md z-10">
        <Link href="/theater">
          <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white" data-testid="button-back">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
        </Link>
        <div className="flex-1 text-center">
          <h1 className="font-display font-bold text-lg truncate max-w-xs mx-auto" data-testid="text-room-title">
            {room.name}
          </h1>
          {room.videoTitle && (
            <p className="text-xs text-gray-500 truncate max-w-xs mx-auto">{room.videoTitle}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSoundMuted(!soundMuted)}
            className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 transition-colors"
            data-testid="button-toggle-sound"
            title={soundMuted ? "Unmute sounds" : "Mute sounds"}
          >
            {soundMuted ? (
              <VolumeX className="w-4 h-4 text-gray-500" />
            ) : (
              <Volume2 className="w-4 h-4 text-purple-400" />
            )}
          </button>
          <div className={cn(
            "flex items-center gap-1 text-xs px-2 py-1 rounded-full",
            isConnected ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
          )}>
            <span className={cn("w-1.5 h-1.5 rounded-full", isConnected ? "bg-green-400" : "bg-red-400")} />
            {isConnected ? "Connected" : "Disconnected"}
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-400 bg-white/5 px-2 py-1 rounded-full">
            <Users className="w-3 h-3" />
            {users.length}
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <div className="flex-1 bg-gray-900 relative">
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
              <div className="text-center space-y-4">
                <Video className="w-16 h-16 text-gray-600 mx-auto" />
                <p className="text-gray-500">No video set for this room</p>
                {room.hostId === user?.id && (
                  <p className="text-xs text-gray-600">Update the room settings to add a video</p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="w-full lg:w-80 xl:w-96 border-t lg:border-t-0 lg:border-l border-white/5 flex flex-col bg-black/50 max-h-[50vh] lg:max-h-none">
          <div className="p-3 border-b border-white/5 flex items-center justify-between">
            <h2 className="font-display font-bold text-sm">Live Chat</h2>
            <span className="text-xs text-gray-500">{messages.length} messages</span>
          </div>

          <ScrollArea className="flex-1 p-3">
            <div className="space-y-3">
              {messages.map((msg, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    "rounded-lg p-2 text-sm",
                    msg.userId === user?.id ? "bg-purple-600/30 ml-4" : "bg-white/5 mr-4"
                  )}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className={cn(
                      "font-bold text-xs",
                      msg.userId === user?.id ? "text-purple-400" : "text-gray-400"
                    )}>
                      {msg.userName || "Guest"}
                    </span>
                    <span className="text-[10px] text-gray-600">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  <p className="text-gray-200 break-words" data-testid={`text-message-${index}`}>{msg.content}</p>
                </motion.div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          <div className="p-3 border-t border-white/5 space-y-2">
            {showEmoji && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-wrap gap-1 p-2 bg-white/5 rounded-lg"
              >
                {quickEmojis.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => {
                      setInputMessage(prev => prev + emoji);
                      setShowEmoji(false);
                    }}
                    className="text-xl p-1 hover:bg-white/10 rounded transition-colors"
                    data-testid={`button-emoji-${emoji}`}
                  >
                    {emoji}
                  </button>
                ))}
              </motion.div>
            )}
            <div className="flex gap-2">
              <button
                onClick={() => setShowEmoji(!showEmoji)}
                disabled={!isAuthenticated || !isConnected}
                className={cn(
                  "p-2 rounded-lg transition-colors shrink-0",
                  showEmoji ? "bg-purple-600/30 text-purple-400" : "bg-white/5 text-gray-400 hover:text-white"
                )}
                data-testid="button-emoji-picker"
              >
                <Smile className="w-5 h-5" />
              </button>
              <Input
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={isAuthenticated ? "Type a message..." : "Login to chat"}
                disabled={!isAuthenticated || !isConnected}
                className="bg-white/5 border-white/10 text-sm"
                data-testid="input-chat-message"
              />
              <Button
                onClick={sendMessage}
                disabled={!isAuthenticated || !isConnected || !inputMessage.trim()}
                size="icon"
                className="bg-purple-600 hover:bg-purple-700 shrink-0"
                data-testid="button-send-message"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
