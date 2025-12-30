import dotenv from "dotenv";

dotenv.config();
console.log("Env loaded. API Key present?", !!process.env.OPENAI_API_KEY);

import express from "express";
import cors from "cors";
import helmet from "helmet";
import { initDB } from "./db/init";
import chatRoutes from "./routes/chat";

initDB();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet());
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

app.use("/api", chatRoutes);

app.use(
  (
    err: Error,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    console.error(err.stack);
    res.status(500).json({ error: "Something went wrong!" });
  }
);

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
