import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
  }

  connect() {
    if (this.socket?.connected) {
      return this.socket;
    }

    this.socket = io('http://localhost:3000', {
      withCredentials: true,
      transports: ['websocket', 'polling']
    });

    this.socket.on('connect', () => {
      console.log('Socket connected for delivery tracking');
      console.log('🔧 Socket ID:', this.socket.id);
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.listeners.clear();
    }
  }

  // Subscribe to order-specific updates
  subscribeToOrder(orderId, callbacks) {
    if (!this.socket) {
      this.connect();
    }

    // Join order room
    this.socket.emit('join_order_room', { order_id: orderId });

    // Store callbacks
    this.listeners.set(orderId, callbacks);

    // Listen for order updates
    this.socket.on('order_update', (data) => {
      if (data.order_id === orderId) {
        callbacks.onUpdate?.(data);
      }
    });

    // Listen for location updates
    this.socket.on('location_update', (data) => {
      if (data.order_id === orderId) {
        callbacks.onLocationUpdate?.(data);
      }
    });

    // Also listen for partner location events (from logistic partner)
    this.socket.onAny((eventName, data) => {
      console.log('🔍 Client received ANY socket event:', eventName, data);
      
      if (eventName.startsWith('partner_location_')) {
        console.log('🔍 Client received partner location event:', eventName, data);
        
        // Handle both structured and raw coordinate formats
        let locationData;
        if (data.lat && data.lng) {
          // Raw coordinates format: {lat: 28.387..., lng: 79.407...}
          locationData = {
            order_id: orderId,
            delivery_partner_location: {
              lat: data.lat,
              lng: data.lng
            },
            partnerId: eventName.replace('partner_location_', ''),
            timestamp: new Date().toISOString()
          };
        } else if (data.location) {
          // Structured format: {location: {lat: ..., lng: ...}}
          locationData = {
            order_id: orderId,
            delivery_partner_location: data.location,
            partnerId: data.partnerId,
            timestamp: data.timestamp
          };
        }
        
        if (locationData) {
          console.log('🔧 Transforming partner location data:', locationData);
          callbacks.onLocationUpdate?.(locationData);
        }
      }
    });

    // Listen for status updates
    this.socket.on('status_update', (data) => {
      if (data.order_id === orderId) {
        callbacks.onStatusUpdate?.(data);
      }
    });
  }

  // Unsubscribe from order updates
  unsubscribeFromOrder(orderId) {
    if (this.socket) {
      this.socket.emit('leave_order_room', { order_id: orderId });
    }
    
    this.listeners.delete(orderId);
    
    // Remove specific listeners
    this.socket?.off('order_update');
    this.socket?.off('location_update');
    this.socket?.off('status_update');
  }

  // Get socket instance
  getSocket() {
    return this.socket;
  }
}

// Export singleton instance
export const socketService = new SocketService();
export default socketService;
