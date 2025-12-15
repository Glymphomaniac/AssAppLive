import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "wouter";
import { ChevronLeft, Send, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import type { PrideRoom as PrideRoomType, PrideMessage } from "@shared/schema";

export default function PrideRoom() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: room, isLoading: roomLoading } = useQuery<PrideRoomType>({
    queryKey: [`/api/pride/rooms/${id}`],
  });

  const { data: messages = [], isLoading: messagesLoading } = useQuery<PrideMessage[]>({
    queryKey: [`/api/pride/rooms/${id}/messages`],
    refetchInterval: 3000,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      return apiRequest("POST", `/api/pride/rooms/${id}/messages`, { content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/pride/rooms/${id}/messages`] });
      setMessage("");
    },
  });

  const handleSendMessage = () => {
    if (message.trim() && isAuthenticated) {
      sendMessageMutation.mutate(message.trim());
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (roomLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-pink-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!room) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-white">
        <div className="text-center">
          <p className="text-xl mb-4">Room not found</p>
          <Link href="/pride">
            <Button variant="outline">Back to Pride</Button>
          </Link>
        </div>
      </div>
    );
  }

  const sortedMessages = [...messages].reverse();

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <div className="fixed inset-0 bg-gradient-to-b from-pink-900/10 via-purple-900/10 to-black pointer-events-none" />

      <header className="relative z-20 flex items-center justify-between p-4 border-b border-white/5 backdrop-blur-md bg-black/50">
        <Link href="/pride">
          <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white" data-testid="button-back">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
        </Link>
        <div className="flex items-center gap-2 flex-1 justify-center">
          <span className="text-2xl">{room.emoji}</span>
          <span className="font-display font-bold truncate max-w-[200px]">{room.name}</span>
        </div>
        <div className="flex items-center gap-1 text-gray-500 text-sm">
          <Users className="w-4 h-4" />
          <span>{room.maxUsers}</span>
        </div>
      </header>

      <ScrollArea className="flex-1 relative z-10 p-4">
        <div className="space-y-4 max-w-2xl mx-auto">
          {messagesLoading ? (
            <div className="text-center py-8">
              <div className="w-6 h-6 border-2 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : sortedMessages.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              <span className="text-4xl block mb-4">💬</span>
              <p>No messages yet. Start the conversation!</p>
            </div>
          ) : (
            sortedMessages.map((msg, index) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.02 }}
                className={`p-3 rounded-lg ${
                  msg.userId === user?.id
                    ? "bg-gradient-to-r from-pink-600/30 to-purple-600/30 ml-8"
                    : "bg-white/5 mr-8"
                }`}
                data-testid={`message-${msg.id}`}
              >
                <p className="text-sm">{msg.content}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {new Date(msg.createdAt!).toLocaleTimeString()}
                </p>
              </motion.div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {isAuthenticated && (
        <div className="relative z-20 p-4 border-t border-white/5 backdrop-blur-md bg-black/50">
          <div className="flex gap-2 max-w-2xl mx-auto">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
              placeholder="Type a message..."
              className="bg-white/5 border-white/10 flex-1"
              data-testid="input-message"
            />
            <Button
              onClick={handleSendMessage}
              disabled={!message.trim() || sendMessageMutation.isPending}
              className="bg-gradient-to-r from-pink-600 to-purple-600"
              data-testid="button-send"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {!isAuthenticated && (
        <div className="relative z-20 p-4 border-t border-white/5 backdrop-blur-md bg-black/50 text-center text-gray-500">
          Sign in to join the conversation
        </div>
      )}
    </div>
  );
}
