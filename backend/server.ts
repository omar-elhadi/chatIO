import "dotenv/config.js";
import express from "express";
import { fileURLToPath } from "url";
import path, { dirname } from "path";
import { createServer } from "http";
import cors from "cors";
import { Server } from "socket.io";
import authRoutes from "./src/routes/auth.js";
import { socketAuthMiddleware } from "./src/middleware/authMiddleware.js";
import { errorHandler } from "./src/middleware/errorHandler.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../dist")));

// Health check endpoint (unprotected)
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", database: "connected" });
});

// Authentication routes (register, login, verify)
app.use("/api/auth", authRoutes);

interface Message {
  id: string;
  username: string;
  message: string;
  room: string;
  timeStamp: Date;
}

interface User {
  id: string;
  username: string;
  room: string;
}

const users: Map<string, User> = new Map();
const messages: Message[] = [];

// Socket.IO authentication middleware
io.use(socketAuthMiddleware);

io.on("connection", (socket) => {
  // socket.userId is now verified
  // socket.authenticated is true
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const userId = (socket as any).userId;
  console.log(`✅ Authenticated user ${userId} connected via Socket.IO`);

  socket.on(
    "Join-room",
    ({ username, room }: { username: string; room: string }) => {
      users.set(socket.id, { id: socket.id, username, room });

      socket.join(room);

      const roomMessages = messages
        .filter((msg) => msg.room === room)
        .slice(-50);

      socket.emit("room-messages", roomMessages);

      const roomUsers = Array.from(users.values()).filter(
        (user) => user.room === room,
      );
      socket.to(room).emit("user-joined", { users: roomUsers, username, room });

      console.log(
        `${username} joined the room: ${room} with socket id: ${socket.id}`,
      );
    },
  );

  socket.on("send-message", ({ message }: { message: string }) => {
    console.log(message);
    const user = users.get(socket.id);

    if (!user) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      username: user.username,
      message,
      room: user.room,
      timeStamp: new Date(),
    };

    messages.push(newMessage);

    io.to(user.room).emit("new-messages", newMessage);
  });

  socket.on("disconnect", () => {
    console.log(`User ${userId} disconnected`);

    const user = users.get(socket.id);
    if (user) {
      socket.to(user.room).emit("user-left", { username: user.username });
      users.delete(socket.id);
      console.log("user disconnected");
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

// Global error handler middleware (MUST be last)
app.use(errorHandler);
