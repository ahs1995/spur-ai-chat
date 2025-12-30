import { Router } from "express";
import { z } from "zod";
import {
  createConversation,
  saveMessage,
  getConversationMessages,
  conversationExists,
} from "../db/init.js";
import { generateReply } from "../services/llm.service.js";
import { ChatResponse } from "../types/index.js";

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
    console.log("📨 Received message request:", {
      body: req.body,
      hasMessage: !!req.body?.message,
    });
    const { message, sessionId } = chatSchema.parse(req.body);

    let conversationId = sessionId;
    // Check if conversation exists, create if not
    if (conversationId) {
      // Verify the conversation exists in DB
      const exists = conversationExists(conversationId);
      if (!exists) {
        console.log(
          "⚠️ Session ID provided but conversation doesn't exist, creating new one"
        );
        conversationId = createConversation();
      }
    } else {
      conversationId = createConversation();
    }

    // Save user message
    const userMsg = saveMessage(conversationId, "user", message);

    // Get history
    const history = getConversationMessages(conversationId).filter(
      (m) => m.id !== userMsg.id
    );

    // Generate AI reply
    const replyText = await generateReply(history, message);

    // Save AI message
    const aiMsg = saveMessage(conversationId, "ai", replyText);

    const response: ChatResponse = {
      reply: replyText,
      sessionId: conversationId,
    };

    res.json(response);
  } catch (error) {
    console.error("❌ Chat Route Error:", error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.issues[0].message });
    }

    if (error instanceof Error) {
      console.error("Error name:", error.name);
      console.error("Error message:", error.message);
      console.error("Error stack:", error.stack);
    }

    res.status(500).json({ error: "Internal server error—try again." });
  }
});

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
