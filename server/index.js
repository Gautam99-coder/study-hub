// server/index.js
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// Middleware
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// DB Connection
const connectDB = require("./config/db");
connectDB();

// Routes
app.use("/api/users", require("./routes/users"));
app.use("/api/groups", require("./routes/groups"));
app.use("/api/resources", require("./routes/resources"));
app.use("/api/comments", require("./routes/comments"));
app.use("/api/messages", require("./routes/messages"));
app.use("/api/categories", require("./routes/categories"));
app.use("/api/contacts", require("./routes/contacts"));

app.get("/", (req, res) => res.send("Study Hub API Running..."));

// -------  Socket.io  -------
const Message = require("./models/Message");
const jwt = require("jsonwebtoken");

io.use((socket, next) => {
  // Optional auth — allow guests to connect read-only
  const token = socket.handshake.auth?.token;
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = decoded;
    } catch (e) {
      socket.user = null;
    }
  }
  next();
});

io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  // Join a group room
  socket.on("join_group", (groupId) => {
    socket.join(groupId);
  });

  // Leave a group room
  socket.on("leave_group", (groupId) => {
    socket.leave(groupId);
  });

  // Send a message
  socket.on("send_message", async ({ groupId, text }) => {
    if (!socket.user) return;
    try {
      const msg = await Message.create({
        group: groupId,
        sender: socket.user.id,
        text,
      });
      await msg.populate("sender", "name avatar");
      io.to(groupId).emit("receive_message", msg);
    } catch (err) {
      console.error("Socket message error:", err);
    }
  });

  // Typing indicator
  socket.on("typing", ({ groupId, userName }) => {
    socket.to(groupId).emit("user_typing", userName);
  });

  socket.on("disconnect", () => {
    console.log("Socket disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n❌ Port ${PORT} is already in use.`);
    console.error(`   Run: taskkill /IM node.exe /F   then restart.\n`);
    process.exit(1);
  } else {
    throw err;
  }
});

process.on('SIGTERM', () => { server.close(() => process.exit(0)); });
process.on('SIGINT',  () => { server.close(() => process.exit(0)); });

