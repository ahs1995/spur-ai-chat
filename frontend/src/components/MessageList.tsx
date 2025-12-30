import { useEffect, useRef } from "react";
import { Bot, MessageCircle } from "lucide-react";
import type { Message } from "../types";
import MessageComponent from "./Message";

interface Props {
  messages: Message[];
  isLoading?: boolean;
}

export default function MessageList({ messages, isLoading = false }: Props) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  return (
    <div
      className="flex-1 overflow-y-auto p-4 bg-white"
      style={{ minHeight: 0 }}
    >
      {messages.length === 0 && !isLoading && (
        <div className="flex flex-col items-center justify-center h-full text-center px-4">
          <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
            <MessageCircle className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Welcome to E-Shop Support!
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            Ask me about orders, returns, shipping, or products.
          </p>
        </div>
      )}

      {messages.map((msg) => (
        <MessageComponent key={msg.id} message={msg} />
      ))}

      {isLoading && (
        <div className="flex justify-start mb-4 animate-fadeIn">
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center mr-2">
            <Bot className="w-5 h-5 text-blue-600" />
          </div>
          <div className="bg-gray-100 text-gray-900 px-4 py-3 rounded-2xl rounded-bl-sm shadow-sm">
            <div className="flex space-x-1">
              <div
                className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"
                style={{ animationDelay: "0ms" }}
              ></div>
              <div
                className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"
                style={{ animationDelay: "150ms" }}
              ></div>
              <div
                className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"
                style={{ animationDelay: "300ms" }}
              ></div>
            </div>
          </div>
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>
  );
}
