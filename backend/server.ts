import "dotenv/config.js";
import express from "express";
import { fileURLToPath } from "url";
import path, { dirname } from "path";
import { createServer } from "http";
import cors from "cors";
import { Server } from "socket.io";
import authRoutes from "./src/routes/auth.js";
import roomRoutes from "./src/routes/rooms.js";
import messageRoutes from "./src/routes/messages.js";
import userRoutes from "./src/routes/users.js";
import notificationRoutes from "./src/routes/notifications.js";
import privateMessageRoutes from "./src/routes/privateMessages.js";
import { socketAuthMiddleware } from "./src/middleware/authMiddleware.js";
import { errorHandler } from "./src/middleware/errorHandler.js";
import { registerSocketHandlers } from "./src/sockets/index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const server = createServer(app);

// CORS configuration
const corsOrigin = process.env.CORS_ORIGIN || "http://localhost:5173";
const corsOptions = {
  origin: corsOrigin,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization"],
  maxAge: 86400, // 24 hours
};

const io = new Server(server, {
  cors: corsOptions,
});

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.static(path.join(__dirname, "../dist")));

// Health check endpoint (unprotected)
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", database: "connected" });
});

// Authentication routes (register, login, verify)
app.use("/api/auth", authRoutes);

// REST API routes
app.use("/api/rooms", roomRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/users", userRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/private", privateMessageRoutes);

// Socket.IO authentication middleware
io.use(socketAuthMiddleware);

io.on("connection", (socket) => {
  // socket.userId is now verified
  // socket.authenticated is true
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const userId = (socket as any).userId;
  console.log(`✅ Authenticated user ${userId} connected via Socket.IO`);

  // Register all socket event handlers
  registerSocketHandlers(io, socket).catch((error) => {
    console.error("Error registering socket handlers:", error);
  });
});


const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

// Global error handler middleware (MUST be last)
app.use(errorHandler);
