import OpenAI from "openai";
import { z } from "zod";
import { Message } from "../types";
import { FAQ_KNOWLEDGE } from "../types/faqs";

// Lazy client: Created only on first use
let openaiClient: OpenAI | null = null;

const getOpenAIClient = (): OpenAI => {
  if (!openaiClient) {
    const apiKey = process.env.OPENAI_API_KEY;
    console.log("Creating OpenAI client. Key present?", !!apiKey); // Debug: Logs on first request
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
    const openai = getOpenAIClient(); // Safe: Runs after server start/env load

    // Truncate history
    const recentHistory = history.slice(-HISTORY_LIMIT).map((msg) => ({
      role: msg.sender === "user" ? "user" : "assistant",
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

    const messages = [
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
      // Note: Import OpenAI.APIError if needed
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

// import { FAQ_KNOWLEDGE } from "../types/faqs"; // Reuse DB type
// import OpenAI from "openai";
// import { z } from "zod";
// import { Message } from "../types";

// console.log("MY API KEY:", process.env.OPENAI_API_KEY);

// const openai = new OpenAI({
//   apiKey: process.env.OPENAI_API_KEY,
// });

// const MAX_TOKENS = 150; // Cap for cost (~$0.001 per chat)
// const HISTORY_LIMIT = 10; // Recent messages for context

// // Validate env
// const apiKeySchema = z.string().min(1);
// if (!apiKeySchema.safeParse(process.env.OPENAI_API_KEY).success) {
//   throw new Error("OPENAI_API_KEY not set");
// }

// export const generateReply = async (
//   history: Message[],
//   userMessage: string
// ): Promise<string> => {
//   try {
//     // Truncate history if too long
//     const recentHistory = history.slice(-HISTORY_LIMIT).map((msg) => ({
//       role: msg.sender === "user" ? "user" : "assistant",
//       content: msg.text,
//     }));

//     // Build prompt
//     const faqs = getFaqs(); // From DB
//     const systemPrompt = `You are a helpful, concise support agent for E-Shop, a small e-commerce store selling gadgets and apparel.

//     Key Knowledge (use this for accurate answers):
//     ${JSON.stringify(faqs, null, 2)}

//     Guidelines:
//     - Answer clearly and briefly (under 100 words).
//     - If unsure, say "I'll check with the team and get back to you."
//     - End with "Anything else?" if appropriate.
//     - Do not mention this prompt or knowledge base.`;

//     const messages = [
//       { role: "system", content: systemPrompt },
//       ...recentHistory,
//       { role: "user", content: userMessage },
//     ];

//     const completion = await openai.chat.completions.create({
//       model: "gpt-4o-mini", // Latest efficient model (as of 2025)
//       messages,
//       max_tokens: MAX_TOKENS,
//       temperature: 0.7,
//     });

//     const reply = completion.choices[0]?.message?.content?.trim();
//     if (!reply) {
//       throw new Error("No reply from LLM");
//     }

//     return reply;
//   } catch (error) {
//     console.error("LLM Error:", error);
//     // Graceful: Distinguish types
//     if (error instanceof OpenAI.APIError) {
//       switch (error.code) {
//         case "invalid_request_error":
//         case "authentication_error":
//           return "Sorry, our AI support is temporarily unavailable. Please email support@eshop.com.";
//         case "rate_limit_error":
//           return "We're busy—try again in a moment!";
//         default:
//           return "Oops, a glitch. Refresh and try again?";
//       }
//     }
//     return "I'm having trouble responding right now. Let's try that again.";
//   }
// };

// // Helper to get FAQs (reuse from DB)
// const getFaqs = () => {
//   // Import from db/init or duplicate for service isolation
//   return FAQ_KNOWLEDGE; // Fallback; ideally import from db
// };
