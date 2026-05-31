require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const path = require("path");

const app = express();
const server = http.createServer(app);

// Socket.io CORS configured exactly as requested
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

app.use(cors());
app.use(express.json());

// Serve static files from public directory
app.use(express.static("public"));

// Root route sends index.html
app.get("/", (req, res) => {
  res.sendFile("index.html", { root: "public" });
});

// In-memory room and user storage
// Structure: rooms = { roomName: [{ id, username, avatar }] }
const rooms = {};

// REST endpoint to get active rooms with user counts
app.get("/api/rooms", (req, res) => {
  const activeRooms = Object.keys(rooms).map(r => ({
    room: r,
    count: rooms[r].length
  }));
  res.json(activeRooms);
});

// Socket.io connection and events
io.on("connection", (socket) => {
  // Join Room
  socket.on("join-room", ({ username, room }) => {
    if (!username || !room) return;

    // Set properties on socket for clean disconnect handling
    socket.username = username;
    socket.room = room;

    socket.join(room);

    // Add user to room data structures
    if (!rooms[room]) {
      rooms[room] = [];
    }
    
    // Check if user is already present to avoid duplicate insertions on reconnect
    const userExists = rooms[room].some(u => u.id === socket.id);
    if (!userExists) {
      rooms[room].push({
        id: socket.id,
        username,
        avatar: username.charAt(0).toUpperCase()
      });
    }

    // Broadcast user joined notification
    io.to(room).emit("user-joined", {
      username,
      message: `${username} joined the chat 👋`,
      system: true
    });

    // Send updated user list to all users in the room
    io.to(room).emit("room-users", {
      room,
      users: rooms[room]
    });

    // Broadcast updated active rooms to all connected clients
    const activeRooms = Object.keys(rooms).map(r => ({
      room: r,
      count: rooms[r].length
    }));
    io.emit("active-rooms", activeRooms);
  });

  // Send Message
  socket.on("send-message", ({ username, message, room, timestamp }) => {
    if (!username || !message || !room) return;

    const avatar = username.charAt(0).toUpperCase();
    const time = timestamp || new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    // Emit to room
    io.to(room).emit("receive-message", {
      username,
      message,
      timestamp: time,
      avatar
    });
  });

  // Typing
  socket.on("typing", () => {
    const room = socket.room;
    const username = socket.username;
    if (room && username) {
      socket.to(room).emit("typing", { username });
    }
  });

  // Stop Typing
  socket.on("stop-typing", () => {
    const room = socket.room;
    if (room) {
      socket.to(room).emit("stop-typing");
    }
  });

  // Disconnect
  socket.on("disconnect", () => {
    const room = socket.room;
    const username = socket.username;

    if (room && username) {
      // Remove user from the room list
      if (rooms[room]) {
        rooms[room] = rooms[room].filter(u => u.id !== socket.id);
        
        // Delete room if empty
        if (rooms[room].length === 0) {
          delete rooms[room];
        }
      }

      // Notify the room
      io.to(room).emit("user-left", {
        username,
        message: `${username} left the chat 👋`,
        system: true
      });

      // Send updated users list if room still exists
      if (rooms[room]) {
        io.to(room).emit("room-users", {
          room,
          users: rooms[room]
        });
      }

      // Broadcast updated active rooms globally
      const activeRooms = Object.keys(rooms).map(r => ({
        room: r,
        count: rooms[r].length
      }));
      io.emit("active-rooms", activeRooms);
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`ChatSphere Server running on port ${PORT}`);
});
