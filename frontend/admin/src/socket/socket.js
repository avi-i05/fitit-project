import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:3000";

export const socket = io(SOCKET_URL, {
  withCredentials: true,
  autoConnect: false,
});

// Add connection event listeners
socket.on('connect', () => {
  console.log('Socket: Connected to server');
});

socket.on('disconnect', () => {
  console.log('Socket: Disconnected from server');
});

socket.on('connect_error', (error) => {
  console.log('Socket: Connection error:', error);
});

export const connectSocket = (adminId) => {
  console.log("Socket: Attempting to connect with adminId:", adminId);
  console.log("Socket: Current connection status:", socket.connected);
  console.log("Socket: Socket ID:", socket.id);
  
  if (!socket.connected) {
    socket.connect();
    
    // Wait for connection before joining room
    socket.on('connect', () => {
      console.log("Socket: Connected to server, joining admin room");
      socket.emit("join_admin_room", adminId);
      console.log("Socket: Joined admin room");
    });
    
    // Handle connection errors
    socket.on('connect_error', (error) => {
      console.error("Socket: Connection error:", error);
    });
  } else {
    console.log("Socket: Already connected, joining admin room immediately");
    socket.emit("join_admin_room", adminId);
  }
};

export const disconnectSocket = () => {
  if (socket.connected) {
    socket.disconnect();
    console.log("Socket: Disconnected");
  } else {
    console.log("Socket: Not connected");
  }
};