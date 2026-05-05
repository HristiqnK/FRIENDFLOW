import http from "http";
import express from "express";
import cors from "cors";
import path from "path";
import dotenv from "dotenv";
import { Server } from "socket.io";
import authRoutes from "./routes/auth.routes.js";
import eventRoutes from "./routes/event.routes.js";
import planRoutes from "./routes/plan.routes.js";
import pollRoutes from "./routes/poll.routes.js";
import taskRoutes from "./routes/task.routes.js";
import participantRoutes from "./routes/participant.routes.js";
import uploadRoutes from "./routes/upload.routes.js";
import friendRoutes from "./routes/friend.routes.js";
import userRoutes from "./routes/user.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import { initSocket } from "./config/socket.js";

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true },
});

initSocket(io);

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "FriendFlow API работи." });
});

app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/events", participantRoutes);
app.use("/api/events", planRoutes);
app.use("/api/events", pollRoutes);
app.use("/api/events", taskRoutes);
app.use("/api/events", uploadRoutes);
app.use("/api/friends", friendRoutes);
app.use("/api/users", userRoutes);
app.use("/api/notifications", notificationRoutes);

app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  const message = err.message || "Възникна неочаквана грешка.";
  res.status(status).json({ message });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`FriendFlow server works on port ${PORT}`);
});