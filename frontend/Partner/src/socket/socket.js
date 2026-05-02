import { io } from "socket.io-client";

const socket = io(`${import.meta.env.VITE_API_URL}`, {
  withCredentials: true,
});

export const connectSocket = (sellerId) => {
  console.log("=== SELLER SOCKET CONNECTION DEBUG ===");
  console.log("Partner Socket: Attempting to connect with sellerId:", sellerId);
  console.log("Partner Socket: Current connection status:", socket.connected);
  console.log("Partner Socket: Socket ID:", socket.id);
  
  if (!socket.connected) {
    socket.connect();
    
    // Wait for connection before joining room
    socket.on('connect', () => {
      console.log("✅ Partner Socket: Connected to server");
      console.log("📡 Socket ID after connect:", socket.id);
      
      // Join seller room for seller-specific events
      socket.emit("join_seller_room", sellerId);
      console.log("🏠 Emitted join_seller_room for:", sellerId);
      
      // Also join general notifications room for cross-communication
      socket.emit("join_notifications_room");
      console.log("🔔 Emitted join_notifications_room");
      
      // Listen for confirmation of room joins
      socket.on('room_joined', (data) => {
        console.log("🏠 Seller room join confirmation:", data);
      });
      
      // Listen for all events to debug what's being received
      socket.onAny((eventName, ...args) => {
        console.log(`🔍 Seller received event: ${eventName}`, args);
      });
      
      console.log("=== END SELLER SOCKET CONNECTION ===");
    });
    
    // Handle connection errors
    socket.on('connect_error', (error) => {
      console.error("❌ Partner Socket: Connection error:", error);
    });
  } else {
    console.log("Partner Socket: Already connected, joining rooms immediately");
    socket.emit("join_seller_room", sellerId);
    socket.emit("join_notifications_room");
    console.log("🏠 Emitted join_seller_room for:", sellerId);
    console.log("🔔 Emitted join_notifications_room");
    
    // Listen for all events to debug what's being received
    socket.onAny((eventName, ...args) => {
      console.log(`🔍 Seller received event: ${eventName}`, args);
    });
  }
};

export const disconnectSocket = () => {
  if (socket.connected) {
    socket.disconnect();
    console.log("Partner Socket: Disconnected");
  } else {
    console.log("Partner Socket: Not connected");
  }
};

export default socket;
