"use client";

import React, { useState, useEffect, useRef } from "react";
import { sendGuildMessage } from "@/app/actions/guild";
import { createClient } from "@/core/clients/supabase";
import type { GuildMessage } from "@/core/clients/guilds";


interface GuildChatProps {
  guildId: string;
  initialMessages: GuildMessage[];
  isMember: boolean;
  currentUserId?: string;
}

export function GuildChat({
  guildId,
  initialMessages,
  isMember,
  currentUserId,
}: GuildChatProps) {
  const [messages, setMessages] = useState<GuildMessage[]>(initialMessages);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Real-time subscription to new messages
  useEffect(() => {
    let channel: any;
    try {
      const supabase = createClient();
      channel = supabase
        .channel(`guild-chat-${guildId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "guild_messages",
            filter: `guild_id=eq.${guildId}`,
          },
          (payload: any) => {
            const newMsg = payload.new as GuildMessage;
            setMessages((prev) => {
              if (prev.some((m) => m.id === newMsg.id)) return prev;
              return [...prev, newMsg];
            });
          }
        )
        .subscribe();
    } catch (err) {
      console.warn("[GuildChat] Supabase realtime subscription failed:", err);
    }

    return () => {
      if (channel) {
        channel.unsubscribe();
      }
    };
  }, [guildId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending || !isMember) return;

    setSending(true);
    setError(null);

    // Optimistic message
    const optimisticId = `temp-${Date.now()}`;
    const optimisticMessage: GuildMessage = {
      id: optimisticId,
      guild_id: guildId,
      user_id: currentUserId || "me",
      message: text,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimisticMessage]);
    setInput("");

    try {
      await sendGuildMessage(guildId, text);
    } catch (err: any) {
      setError(err.message || "Failed to send message");
      // Remove optimistic message on error
      setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-[550px] flex-col overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/70 backdrop-blur-xl shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-3.5 bg-slate-950/40">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <h4 className="text-sm font-semibold text-slate-200">Guild Live Lounge</h4>
        </div>
        <span className="text-xs text-slate-500 font-mono">
          {messages.length} messages
        </span>
      </div>

      {/* Message List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 scrollbar-thin scrollbar-thumb-slate-800">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center p-6 text-slate-500 text-sm">
            <span className="text-3xl mb-2">💬</span>
            <p className="font-medium text-slate-400">No messages yet</p>
            <p className="text-xs mt-1">Be the first to say something in the lounge!</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.user_id === currentUserId;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
              >
                <div className="flex items-center gap-1.5 mb-1 px-1">
                  <span className="text-[11px] font-medium text-slate-400">
                    {msg.profile?.display_name || msg.profile?.username || (isMe ? "You" : "Member")}
                  </span>
                  <span className="text-[10px] text-slate-600">
                    {new Date(msg.created_at).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                    isMe
                      ? "bg-gradient-to-r from-pink-600 to-purple-600 text-white rounded-tr-none shadow-md shadow-pink-600/10"
                      : "bg-slate-800/90 text-slate-200 rounded-tl-none border border-slate-700/50"
                  }`}
                >
                  <p className="break-words whitespace-pre-wrap">{msg.message}</p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="border-t border-slate-800/80 p-3 bg-slate-950/40">
        {error && (
          <p className="text-xs text-rose-400 mb-2 px-1">{error}</p>
        )}
        {isMember ? (
          <form onSubmit={handleSend} className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Send message to guild..."
              disabled={sending}
              className="flex-1 rounded-xl border border-slate-700/60 bg-slate-900/80 px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:border-pink-500 focus:outline-none focus:ring-1 focus:ring-pink-500"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="flex items-center justify-center rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-pink-600/20 hover:from-pink-500 hover:to-purple-500 disabled:opacity-50 transition-all"
            >
              {sending ? "..." : "Send"}
            </button>
          </form>
        ) : (
          <div className="text-center py-2 text-xs text-slate-400">
            Join this guild to participate in the live lounge chat.
          </div>
        )}
      </div>
    </div>
  );
}

export default GuildChat;
