import { useState, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import { Bot, X, MessageCircle } from "lucide-react";
import MessageList from "./MessageList";
import ChatInput from "./ChatInput";
import type { Message, ChatResponse } from "../types";

const API_BASE = import.meta.env.VITE_API_URL || "";

export default function ChatWidget() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    const savedSession = localStorage.getItem("chatSessionId");
    if (savedSession) {
      setSessionId(savedSession);
      fetchHistory(savedSession);
    }
  }, []);

  const fetchHistory = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/${id}/messages`);
      if (res.ok) {
        const history = (await res.json()) as Message[];
        setMessages(history);
      }
    } catch (err) {
      console.error("History load failed:", err);
    }
  };

  const handleSend = async (message: string) => {
    if (isLoading) return;

    const tempId = uuidv4();
    const userMsg: Message = {
      id: tempId,
      conversationId: sessionId || uuidv4(),
      sender: "user",
      text: message,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    let currentSessionId = sessionId;
    if (!currentSessionId) {
      currentSessionId = uuidv4();
      setSessionId(currentSessionId);
      localStorage.setItem("chatSessionId", currentSessionId);
    }

    try {
      const res = await fetch(`${API_BASE}/api/message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, sessionId: currentSessionId }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Send failed");
      }

      const data: ChatResponse = await res.json();
      const aiMsg: Message = {
        id: uuidv4(),
        conversationId: data.sessionId,
        sender: "ai",
        text: data.reply,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);
      setSessionId(data.sessionId);
      localStorage.setItem("chatSessionId", data.sessionId);
    } catch (err) {
      console.error("Chat error:", err);
      const errorMsg: Message = {
        id: uuidv4(),
        conversationId: currentSessionId,
        sender: "ai",
        text:
          (err as Error).message ||
          "Sorry, something went wrong. Please try again.",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        style={{
          zIndex: 9999,
          border: "3px solid white",
          boxShadow: "0 10px 40px rgba(0,0,0,0.3)",
        }}
        className="fixed bottom-6 right-6 w-16 h-16 bg-blue-600 text-white rounded-full hover:bg-blue-700 active:scale-95 transition-all flex items-center justify-center"
      >
        <MessageCircle className="w-7 h-7" />
        {messages.length > 0 && (
          <span className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center border-2 border-white">
            {messages.filter((m) => m.sender === "ai").length}
          </span>
        )}
      </button>
    );
  }

  return (
    <div
      style={{
        zIndex: 9999,
        boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
        border: "1px solid #e5e7eb",
      }}
      className={`fixed bottom-6 right-6 bg-white rounded-2xl flex flex-col transition-all ${
        isMinimized ? "w-80 h-16" : "w-96 h-[600px]"
      }`}
    >
      {/* Header */}
      <div className="p-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-2xl flex items-center justify-between flex-shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0">
            <Bot className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-base">E-Shop Support</h3>
            <p className="text-xs text-blue-100">
              {isLoading ? "Typing..." : "Online • Ready to help"}
            </p>
          </div>
        </div>
        <div className="flex space-x-1 flex-shrink-0">
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            title={isMinimized ? "Expand" : "Minimize"}
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d={isMinimized ? "M5 15l7-7 7 7" : "M19 9l-7 7-7-7"}
              />
            </svg>
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      {!isMinimized && (
        <>
          <MessageList messages={messages} isLoading={isLoading} />
          <ChatInput onSend={handleSend} disabled={isLoading} />
        </>
      )}
    </div>
  );
}
