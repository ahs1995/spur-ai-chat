import { useState, useEffect, useRef } from "react";
import { Send } from "lucide-react";
import { z } from "zod";

const messageSchema = z.string().min(1, "Message cannot be empty").max(1000);

interface Props {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export default function ChatInput({ onSend, disabled = false }: Props) {
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const MAX_LENGTH = 1000;
  const charCount = input.length;
  const isNearLimit = charCount > 800;

  const handleSubmit = () => {
    if (disabled || !input.trim()) return;

    try {
      messageSchema.parse(input.trim());
      onSend(input.trim());
      setInput("");
      setError("");
    } catch (err) {
      if (err instanceof z.ZodError) {
        setError(err.issues[0].message);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        120
      )}px`;
    }
  }, [input]);

  return (
    <div className="p-4 border-t bg-white">
      {error && (
        <div className="mb-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600 text-xs">{error}</p>
        </div>
      )}

      <div className="flex items-end space-x-2">
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            disabled={disabled}
            rows={1}
            maxLength={MAX_LENGTH}
            className="w-full px-4 py-3 pr-16 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-all"
          />
          {isNearLimit && (
            <span
              className={`absolute bottom-2 right-2 text-xs ${
                charCount >= MAX_LENGTH ? "text-red-500" : "text-gray-400"
              }`}
            >
              {charCount}/{MAX_LENGTH}
            </span>
          )}
        </div>

        <button
          onClick={handleSubmit}
          disabled={disabled || !input.trim() || input.length > MAX_LENGTH}
          className="px-4 py-3 bg-blue-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-700 active:scale-95 transition-all flex items-center justify-center shadow-sm"
          title={disabled ? "Please wait..." : "Send message (Enter)"}
        >
          <Send className="w-5 h-5" />
        </button>
      </div>

      <p className="text-xs text-gray-500 mt-2">
        Press{" "}
        <kbd className="px-1 py-0.5 bg-gray-100 border border-gray-300 rounded text-xs">
          Enter
        </kbd>{" "}
        to send,
        <kbd className="px-1 py-0.5 bg-gray-100 border border-gray-300 rounded text-xs ml-1">
          Shift+Enter
        </kbd>{" "}
        for new line
      </p>
    </div>
  );
}
