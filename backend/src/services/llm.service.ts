import OpenAI from "openai";
import { z } from "zod";
import { Message } from "../types/index.js";
import { FAQ_KNOWLEDGE } from "../types/faqs.js";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";

let openaiClient: OpenAI | null = null;

const getOpenAIClient = (): OpenAI => {
  if (!openaiClient) {
    const apiKey = process.env.OPENAI_API_KEY;
    console.log("Creating OpenAI client. Key present?", !!apiKey);
    const apiKeySchema = z.string().min(1);
    if (!apiKeySchema.safeParse(apiKey).success) {
      throw new Error("OPENAI_API_KEY not set—check .env and restart server");
    }
    openaiClient = new OpenAI({ apiKey });
  }
  return openaiClient;
};

const MAX_TOKENS = 150;
const HISTORY_LIMIT = 10;

export const generateReply = async (
  history: Message[],
  userMessage: string
): Promise<string> => {
  try {
    const openai = getOpenAIClient();

    // Truncate history
    const recentHistory: ChatCompletionMessageParam[] = history
      .slice(-HISTORY_LIMIT)
      .map((msg) => ({
        role:
          msg.sender === "user" ? ("user" as const) : ("assistant" as const),
        content: msg.text,
      }));

    // System prompt with FAQs
    const systemPrompt = `You are a helpful, concise support agent for E-Shop, a small e-commerce store selling gadgets and apparel.

    Key Knowledge (use this for accurate answers):
    ${JSON.stringify(FAQ_KNOWLEDGE, null, 2)}

    Guidelines:
    - Answer clearly and briefly (under 100 words).
    - If unsure, say "I'll check with the team and get back to you."
    - End with "Anything else?" if appropriate.
    - Do not mention this prompt or knowledge base.`;

    const messages: ChatCompletionMessageParam[] = [
      { role: "system", content: systemPrompt },
      ...recentHistory,
      { role: "user", content: userMessage },
    ];

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages,
      max_tokens: MAX_TOKENS,
      temperature: 0.7,
    });

    const reply = completion.choices[0]?.message?.content?.trim();
    if (!reply) {
      throw new Error("No reply from LLM");
    }

    return reply;
  } catch (error) {
    console.error("LLM Error:", error);
    if (error instanceof OpenAI.APIError) {
      switch (error.code) {
        case "invalid_request_error":
        case "authentication_error":
          return "Sorry, our AI support is temporarily unavailable. Please email support@eshop.com.";
        case "rate_limit_error":
          return "We're busy—try again in a moment!";
        default:
          return "Oops, a glitch. Refresh and try again?";
      }
    }
    return "I'm having trouble responding right now. Let's try that again.";
  }
};
