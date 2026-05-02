import { createContext, useContext, useState, useEffect } from 'react';
import socket, { connectSocket, disconnectSocket } from '../../socket/socket';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Add a new notification
  const addNotification = (notification) => {
    const newNotification = {
      id: Date.now(),
      ...notification,
      timestamp: new Date(),
      read: false
    };
    
    setNotifications(prev => [newNotification, ...prev]);
    setUnreadCount(prev => prev + 1);
  };

  // Mark notification as read
  const markAsRead = (notificationId) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId ? { ...notif, read: true } : notif
      )
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  // Mark all notifications as read
  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notif => ({ ...notif, read: true }))
    );
    setUnreadCount(0);
  };

  // Remove notification
  const removeNotification = (notificationId) => {
    setNotifications(prev => {
      const notification = prev.find(notif => notif.id === notificationId);
      if (notification && !notification.read) {
        setUnreadCount(count => Math.max(0, count - 1));
      }
      return prev.filter(notif => notif.id !== notificationId);
    });
  };

  // Clear all notifications
  const clearAllNotifications = () => {
    setNotifications([]);
    setUnreadCount(0);
  };

  // Set up socket listeners for new orders
  useEffect(() => {
    // Listen for new orders
    socket.on('new-order', (order) => {
      addNotification({
        type: 'order',
        title: 'New Order Received!',
        message: `Order #${order._id?.slice(-6)?.toUpperCase()} for ₹${order.totalAmount}`,
        data: order,
        icon: '📦'
      });
    });

    // Listen for order status updates
    socket.on('order-status-update', (data) => {
      addNotification({
        type: 'order_status',
        title: `Order Status Updated`,
        message: `Order #${data.orderId?.slice(-6)?.toUpperCase()} is now ${data.status}`,
        data: data,
        icon: '🔄'
      });
    });

    // Cleanup
    return () => {
      socket.off('new-order');
      socket.off('order-status-update');
    };
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        addNotification,
        markAsRead,
        markAllAsRead,
        removeNotification,
        clearAllNotifications
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

export default NotificationProvider;
