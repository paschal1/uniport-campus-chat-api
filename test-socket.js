// test-socket.js
import { io } from "socket.io-client";

const socket = io("http://localhost:3001", {
  query: { userId: "2" },   // 👈 matches your gateway expecting userId
  transports: ["websocket"], // 👈 force websocket (no polling)
});

socket.on("connect", () => {
  console.log("✅ Connected with id:", socket.id);
});

socket.on("connect_error", (err) => {
  console.error("❌ Connect error:", err.message);
});

socket.on("receive_message", (msg) => {
  console.log("📩 Received message:", msg);
});
