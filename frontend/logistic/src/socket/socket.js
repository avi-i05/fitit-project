import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export const socket = io(SOCKET_URL, {
  withCredentials: true,
  autoConnect: false,
});

export const connectSocket = (partnerId) => {
  console.log("=== LOGISTIC PARTNER SOCKET CONNECTION DEBUG ===");
  console.log("Logistic Socket: Attempting to connect with partnerId:", partnerId);
  console.log("Logistic Socket: Current connection status:", socket.connected);
  console.log("Logistic Socket: Socket ID:", socket.id);
  
  if (!socket.connected) {
    socket.connect();
    
    socket.on('connect', () => {
      console.log("✅ Logistic Socket: Connected to server");
      console.log("📡 Socket ID after connect:", socket.id);
      
      // Join partner room for partner-specific events
      socket.emit("join_partner_room", partnerId);
      console.log("🏠 Emitted join_partner_room for:", partnerId);
      
      // Also join general notifications room for cross-communication
      socket.emit("join_notifications_room");
      console.log("🔔 Emitted join_notifications_room");
      
      // Listen for confirmation of room joins
      socket.on('room_joined', (data) => {
        console.log("🏠 Room join confirmation:", data);
      });
      
      // Listen for all events to debug what's being received
      socket.onAny((eventName, ...args) => {
        console.log(`🔍 Logistic received event: ${eventName}`, args);
      });
      
      console.log("=== END LOGISTIC PARTNER SOCKET CONNECTION ===");
    });
    
    socket.on('connect_error', (error) => {
      console.error("❌ Logistic Socket: Connection error:", error);
    });
  } else {
    console.log("Logistic Socket: Already connected, joining rooms immediately");
    socket.emit("join_partner_room", partnerId);
    socket.emit("join_notifications_room");
    console.log("🏠 Emitted join_partner_room for:", partnerId);
    console.log("🔔 Emitted join_notifications_room");
    
    // Listen for all events to debug what's being received
    socket.onAny((eventName, ...args) => {
      console.log(`🔍 Logistic received event: ${eventName}`, args);
    });
  }
};

export const disconnectSocket = () => {
  if (socket.connected) {
    socket.disconnect();
    console.log('Socket disconnected');
  }
};

export const updateLiveLocation = (partnerId, location, orderId = null) => {
  if (socket.connected) {
    socket.emit("update_location", { 
      partnerId, 
      location, 
      orderId,
      timestamp: new Date().toISOString()
    });
    console.log('Location updated:', { partnerId, location, orderId });
  }
};

export const updateOrderStatus = (partnerId, orderId, status) => {
  if (socket.connected) {
    socket.emit("update_order_status", { 
      partnerId, 
      orderId, 
      status,
      timestamp: new Date().toISOString()
    });
    console.log('Order status updated:', { partnerId, orderId, status });
  }
};

export const notifyOrderArrival = (partnerId, orderId) => {
  if (socket.connected) {
    socket.emit("order_arrival", { 
      partnerId, 
      orderId,
      timestamp: new Date().toISOString()
    });
    console.log('Order arrival notified:', { partnerId, orderId });
  }
};

export const notifyTrialStart = (partnerId, orderId) => {
  if (socket.connected) {
    socket.emit("trial_started", { 
      partnerId, 
      orderId,
      timestamp: new Date().toISOString()
    });
    console.log('Trial started:', { partnerId, orderId });
  }
};

// Enhanced socket event listeners
export const setupSocketListeners = (callbacks) => {
  console.log('🔧 setupSocketListeners called with callbacks:', Object.keys(callbacks));
  console.log('🔧 Socket connected status:', socket.connected);
  console.log('🔧 Socket ID:', socket.id);
  
  socket.on('new_order', callbacks.onNewOrder || (() => {}));
  socket.on('order_status_update', callbacks.onStatusUpdate || (() => {}));
  socket.on('order-status-updated', callbacks.onStatusUpdate || (() => {})); // Also listen for the transformed event name
  socket.on('ready_to_pickup', callbacks.onReadyToPickup || (() => {}));
  socket.on('location_request', callbacks.onLocationRequest || (() => {}));
  socket.on('partner_assigned', callbacks.onPartnerAssigned || (() => {}));
  socket.on('disconnect', callbacks.onDisconnect || (() => {}));
  socket.on('connect', callbacks.onConnect || (() => {}));
  socket.on('error', callbacks.onError || (() => {}));
  
  console.log('✅ All socket listeners registered');
  console.log('🔧 Testing onStatusUpdate callback:', typeof callbacks.onStatusUpdate);
};

export const removeSocketListeners = () => {
  socket.off('new_order');
  socket.off('order_status_update');
  socket.off('order-status-updated'); // Also remove the transformed event listener
  socket.off('ready_to_pickup');
  socket.off('location_request');
  socket.off('partner_assigned');
  socket.off('disconnect');
  socket.off('connect');
  socket.off('error');
};