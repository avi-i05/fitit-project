import React, { useState, useEffect, useContext } from 'react';
import { FaTruck, FaBox, FaClock, FaCheckCircle, FaSignOutAlt, FaBell, FaUser } from 'react-icons/fa';
import OrderManagementPanel from '../components/OrderManagementPanel';
import { connectSocket, disconnectSocket, setupSocketListeners, removeSocketListeners } from '../socket/socket';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';

const PartnerDashboard = () => {
  console.log('🔧 PartnerDashboard component mounting...');
  const { user, logout, updateUser } = useContext(AuthContext);
  const navigate = useNavigate();
  console.log('🔧 User in PartnerDashboard:', user?._id);
  const [partner, setPartner] = useState(null);
  const [isOnline, setIsOnline] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [stats, setStats] = useState({
    totalOrders: 0,
    completedOrders: 0,
    activeOrders: 0,
    earnings: 0
  });

  // Mock partner data - replace with actual authentication
  useEffect(() => {
    const mockPartner = {
      _id: 'partner123',
      name: 'Raj Kumar',
      phone: '+91 98765 12345',
      email: 'raj.kumar@logistics.com',
      vehicle: {
        type: 'Motorcycle',
        number: 'HR-26-AB-1234'
      },
      isOnline: true
    };
    
    setPartner(mockPartner);
    setIsOnline(mockPartner.isOnline);
    
    // Mock stats
    setStats({
      totalOrders: 45,
      completedOrders: 42,
      activeOrders: 3,
      earnings: 15420
    });
  }, []);

  // Socket integration for real-time updates
  useEffect(() => {
    if (partner?._id) {
      connectSocket(partner._id);

      const callbacks = {
        onConnect: () => {
          console.log('Partner connected to socket');
          setIsOnline(true);
        },
        onDisconnect: () => {
          console.log('Partner disconnected from socket');
          setIsOnline(false);
        },
        onNewOrder: (order) => {
          console.log('New order received:', order);
          setNotifications(prev => [{
            id: Date.now(),
            type: 'new_order',
            message: `New order #${order._id?.slice(-8)} assigned`,
            timestamp: new Date(),
            read: false
          }, ...prev]);
        },
        onStatusUpdate: (data) => {
          console.log('🚨 PARTNERDASHBOARD onStatusUpdate TRIGGERED!');
          console.log('=== LOGISTIC PARTNER SOCKET RECEIVED ===');
          console.log('✅ Order status updated by seller:', data);
          console.log('Order ID:', data.orderId);
          console.log('New Status:', data.status);
          console.log('Updated By:', data.updatedBy);
          console.log('Timestamp:', data.timestamp);
          
          // Update notifications
          console.log('📢 Adding notification...');
          setNotifications(prev => [{
            id: Date.now(),
            type: 'status_update',
            message: `Order #${data.orderId?.slice(-8)} updated to ${data.status}`,
            timestamp: new Date(),
            read: false
          }, ...prev]);
          
          // Trigger order update in OrderManagementPanel
          console.log('🔄 Calling handleOrderUpdate...');
          handleOrderUpdate(data);
          
          // Also notify DashboardPage of the update
          console.log('📡 Notifying DashboardPage of order update...');
          const dashboardEvent = new CustomEvent('orderStatusUpdate', { detail: data });
          window.dispatchEvent(dashboardEvent);
          
          console.log('=== END STATUS UPDATE HANDLING ===');
        },
        onReadyToPickup: (data) => {
          console.log('=== LOGISTIC PARTNER SOCKET RECEIVED ===');
          console.log('✅ Order ready for pickup:', data);
          console.log('Order ID:', data.orderId);
          console.log('Seller ID:', data.sellerId);
          console.log('Timestamp:', data.timestamp);
          
          // Update notifications for ready to pickup
          setNotifications(prev => [{
            id: Date.now(),
            type: 'ready_to_pickup',
            message: `Order #${data.orderId?.slice(-8)} is ready for pickup!`,
            timestamp: new Date(),
            read: false
          }, ...prev]);
          
          // Trigger order update in OrderManagementPanel
          handleOrderUpdate(data);
          
          // Also notify DashboardPage of the update
          console.log('📡 Notifying DashboardPage of ready to pickup...');
          const dashboardEvent = new CustomEvent('orderStatusUpdate', { detail: data });
          window.dispatchEvent(dashboardEvent);
          
          console.log('📦 Order #${data.orderId?.slice(-8)} is ready for pickup!');
          console.log('=== END READY TO PICKUP HANDLING ===');
        },
        onError: (error) => {
          console.error('Socket error:', error);
        }
      };

      console.log('🔧 Setting up socket listeners in PartnerDashboard...');
      console.log('🔧 Socket connected status:', socket.connected);
      console.log('🔧 Socket ID:', socket.id);
      
      setupSocketListeners(callbacks);
      
      console.log('✅ Socket listeners set up successfully');
      console.log('🔧 Testing if listeners are active...');

      return () => {
        console.log('🔧 Cleaning up socket listeners...');
        removeSocketListeners();
        disconnectSocket();
      };
    }
  }, [partner?._id]);

  const handleOrderUpdate = (data) => {
    console.log('🚨 handleOrderUpdate CALLED!');
    console.log('Order updated in dashboard:', data);
    console.log('🔄 Triggering order list refresh due to status update...');
    
    // Find and refresh the OrderManagementPanel
    // This will trigger the OrderManagementPanel to fetch fresh data
    console.log('📡 Dispatching custom refresh event...');
    const event = new CustomEvent('refreshOrders', { detail: data });
    window.dispatchEvent(event);
    console.log('✅ Custom refresh event dispatched!');
    
    // Update stats if needed
    if (data.status === 'delivered') {
      setStats(prev => ({
        ...prev,
        completedOrders: prev.completedOrders + 1,
        activeOrders: Math.max(0, prev.activeOrders - 1)
      }));
    }
  };

  const markNotificationAsRead = (notificationId) => {
    setNotifications(prev => prev.map(n => 
      n.id === notificationId ? { ...n, read: true } : n
    ));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  if (!partner) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <FaTruck className="text-blue-600 text-2xl" />
                <h1 className="text-xl font-bold text-gray-900">Fit-It Logistics</h1>
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                <span className="text-sm text-gray-600">
                  {isOnline ? 'Online' : 'Offline'}
                </span>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Notifications */}
              <div className="relative">
                <button className="relative p-2 text-gray-600 hover:text-gray-900">
                  <FaBell className="text-xl" />
                  {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>
                
                {notifications.length > 0 && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                    <div className="p-4 border-b border-gray-200">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-gray-900">Notifications</h3>
                        <button
                          onClick={clearNotifications}
                          className="text-sm text-blue-600 hover:text-blue-800"
                        >
                          Clear all
                        </button>
                      </div>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {notifications.map(notification => (
                        <div
                          key={notification.id}
                          onClick={() => markNotificationAsRead(notification.id)}
                          className={`p-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50 ${
                            !notification.read ? 'bg-blue-50' : ''
                          }`}
                        >
                          <p className="text-sm text-gray-900">{notification.message}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(notification.timestamp).toLocaleTimeString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              {/* User Menu */}
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="font-medium text-gray-900">{partner.name}</p>
                  <p className="text-sm text-gray-500">{partner.vehicle.number}</p>
                </div>
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white">
                  <FaUser />
                </div>
                <button className="p-2 text-gray-600 hover:text-gray-900">
                  <FaSignOutAlt />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-blue-100 rounded-lg p-3">
                <FaBox className="text-blue-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Orders</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalOrders}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-green-100 rounded-lg p-3">
                <FaCheckCircle className="text-green-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900">{stats.completedOrders}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-orange-100 rounded-lg p-3">
                <FaClock className="text-orange-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active</p>
                <p className="text-2xl font-bold text-gray-900">{stats.activeOrders}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-purple-100 rounded-lg p-3">
                <span className="text-purple-600 text-xl font-bold">₹</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Earnings</p>
                <p className="text-2xl font-bold text-gray-900">{stats.earnings.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Order Management Panel */}
        <OrderManagementPanel
          partnerId={partner._id}
          onOrderUpdate={handleOrderUpdate}
        />
      </main>
    </div>
  );
};

export default PartnerDashboard;
