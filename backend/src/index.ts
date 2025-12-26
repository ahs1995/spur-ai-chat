import dotenv from "dotenv"; // dotenv FIRST

// Load env IMMEDIATELY
dotenv.config({ path: "../.env" });
console.log("Env loaded. API Key present?", !!process.env.OPENAI_API_KEY); // Debug: Should log "true" if key is set

// Now safe to import env-dependent stuff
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

// Error handler BEFORE listen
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

// import express from "express";
// import cors from "cors";
// import helmet from "helmet";
// import dotenv from "dotenv";
// import { initDB } from "./db/init";
// import chatRoutes from "./routes/chat"; // We'll create this

// dotenv.config({ path: "../.env" });
// initDB();

// const app = express();
// const PORT = process.env.PORT || 3001;

// app.use(helmet()); // Security
// app.use(cors({ origin: "http://localhost:5173" })); // Vite default port
// app.use(express.json());

// app.use("/api", chatRoutes); // Mount routes

// app.listen(PORT, () => {
//   console.log(`Backend running on http://localhost:${PORT}`);
// });

// // Catch-all error handler (latest Express practice)
// app.use(
//   (
//     err: Error,
//     req: express.Request,
//     res: express.Response,
//     next: express.NextFunction
//   ) => {
//     console.error(err.stack);
//     res.status(500).json({ error: "Something went wrong!" });
//   }
// );
