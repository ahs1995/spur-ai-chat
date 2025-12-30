export interface Message {
  id: string;
  conversationId: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
}

export interface ChatResponse {
  reply: string;
  sessionId: string;
}
