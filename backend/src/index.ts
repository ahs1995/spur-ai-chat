import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
// import chatRoutes from "./routes/chat"; // We'll create this

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet()); // Security
app.use(cors({ origin: "http://localhost:5173" })); // Vite default port
app.use(express.json());

// app.use("/api", chatRoutes); // Mount routes

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
