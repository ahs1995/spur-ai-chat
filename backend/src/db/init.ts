import Database from "better-sqlite3";
import { v4 as uuidv4 } from "uuid";
import path from "path";
import { fileURLToPath } from "url";
import { FAQ_KNOWLEDGE } from "../types/faqs"; // We'll create this next

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH =
  process.env.DB_PATH || path.join(__dirname, "../../data/spur.db");

// Ensure data dir exists
const fs = require("fs");
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new Database(DB_PATH);

// Schema: Run once on init
export const initDB = () => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL,
      sender TEXT NOT NULL CHECK (sender IN ('user', 'ai')),
      text TEXT NOT NULL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (conversation_id) REFERENCES conversations (id)
    );

    -- Seed FAQs as a simple JSON blob in a config table (optional; for extensibility)
    CREATE TABLE IF NOT EXISTS config (
      key TEXT PRIMARY KEY,
      value TEXT
    );

    INSERT OR IGNORE INTO config (key, value) VALUES ('faqs', '${JSON.stringify(
      FAQ_KNOWLEDGE
    ).replace(/'/g, "''")}');
  `);

  console.log("DB initialized at", DB_PATH);
};

// Helpers
export interface Message {
  id: string;
  conversationId: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string; // ISO string for frontend
}

export const createConversation = (): string => {
  const id = uuidv4();
  db.prepare("INSERT INTO conversations (id) VALUES (?)").run(id);
  return id;
};

export const saveMessage = (
  conversationId: string,
  sender: "user" | "ai",
  text: string
): Message => {
  const id = uuidv4();
  const stmt = db.prepare(
    "INSERT INTO messages (id, conversation_id, sender, text) VALUES (?, ?, ?, ?)"
  );
  stmt.run(id, conversationId, sender, text);
  return {
    id,
    conversationId,
    sender,
    text,
    timestamp: new Date().toISOString(),
  };
};

export const getConversationMessages = (conversationId: string): Message[] => {
  return db
    .prepare(
      "SELECT * FROM messages WHERE conversation_id = ? ORDER BY timestamp ASC"
    )
    .all(conversationId) as Message[]; // Type assertion for simplicity
};

export const getFaqs = (): typeof FAQ_KNOWLEDGE => {
  const row = db.prepare('SELECT value FROM config WHERE key = "faqs"').get();
  return row ? JSON.parse(row.value) : FAQ_KNOWLEDGE;
};

// Close on process exit (for clean shutdown)
process.on("SIGINT", () => db.close());
