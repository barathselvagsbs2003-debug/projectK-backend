const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const cors = require("cors");

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Store recent history (optional, for initial load)
let dataHistory = [];
const MAX_HISTORY = 50;

app.post("/api/data", (req, res) => {
  const data = req.body;
  
  // Basic validation
  if (!data || typeof data.temperature === 'undefined') {
    return res.status(400).send("Invalid data");
  }

  // Add timestamp
  const timestampedData = {
    ...data,
    timestamp: new Date().toISOString()
  };

  // Keep history
  dataHistory.push(timestampedData);
  if (dataHistory.length > MAX_HISTORY) dataHistory.shift();

  // Send to frontend instantly
  io.emit("sensorData", timestampedData);

  // Alert logic
  if (data.temperature > 50) {
    io.emit("alert", {
      type: "OVERHEAT",
      message: `Critical: Overheat detected! Current Temp: ${data.temperature}°C`,
      value: data.temperature,
      timestamp: new Date().toISOString()
    });
  }

  if (data.vibration > 4) {
    io.emit("alert", {
      type: "VIBRATION",
      message: `Warning: High Vibration level: ${data.vibration}`,
      value: data.vibration,
      timestamp: new Date().toISOString()
    });
  }

  res.send({ status: "ok", received: data });
});

// Initial data emit on connection
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);
  socket.emit("history", dataHistory);
  
  socket.on("disconnect", () => {
    console.log("Client disconnected");
  });
});

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => {
  console.log(`🚀 Sensor Dashboard Server running on port ${PORT}`);
});
