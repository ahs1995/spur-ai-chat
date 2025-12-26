import { Router } from "express";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";
import {
  createConversation,
  saveMessage,
  getConversationMessages,
} from "../db/init";
import { generateReply } from "../services/llm.service";
import { ChatRequest, ChatResponse } from "../types";

const router = Router();

// Input schema
const chatSchema = z.object({
  message: z
    .string()
    .min(1, "Message cannot be empty")
    .max(1000, "Message too long—keep under 1000 chars"),
  sessionId: z.string().uuid().optional(),
});

router.post("/message", async (req, res) => {
  try {
    const { message, sessionId } = chatSchema.parse(req.body);

    let conversationId = sessionId;
    if (!conversationId) {
      conversationId = createConversation();
    }

    // Save user message
    const userMsg = saveMessage(conversationId, "user", message);

    // Get history (up to now)
    const history = getConversationMessages(conversationId).filter(
      (m) => m.id !== userMsg.id
    ); // Exclude just-saved

    // Generate AI reply
    const replyText = await generateReply(history, message);

    // Save AI message
    const aiMsg = saveMessage(conversationId, "ai", replyText);

    // Response
    const response: ChatResponse = {
      reply: replyText,
      sessionId: conversationId,
    };

    res.json(response);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors[0].message });
    }
    console.error("Chat Error:", error);
    res.status(500).json({ error: "Internal server error—try again." });
  }
});

// Bonus: GET /conversations/:id/messages (for history on reload)
router.get("/:id/messages", (req, res) => {
  try {
    const { id } = z
      .object({ id: z.string().uuid() })
      .parse({ id: req.params.id });
    const messages = getConversationMessages(id);
    res.json(messages);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid conversation ID" });
    }
    res.status(500).json({ error: "Failed to fetch history" });
  }
});

export default router;
