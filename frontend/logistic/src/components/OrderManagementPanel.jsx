import React, { useState, useEffect } from 'react';
import { FaBox, FaTruck, FaClock, FaCheckCircle, FaTimes, FaMapMarkerAlt, FaPhone, FaUser } from 'react-icons/fa';
import LiveLocationTracker from './LiveLocationTracker';
import { socket, connectSocket, disconnectSocket, setupSocketListeners, removeSocketListeners } from '../socket/socket';
import API from '../services/api';

const OrderManagementPanel = ({ partnerId, onOrderUpdate }) => {
  const [orders, setOrders] = useState([]);
  const [activeOrder, setActiveOrder] = useState(null);
  const [isTracking, setIsTracking] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch orders for this partner
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        console.log('🔄 Fetching orders for partner:', partnerId);
        console.log('🔄 Making API call to: /nearby-orders/' + partnerId);
        
        // Fetch nearby orders for this partner
        const response = await API.get(`/nearby-orders/${partnerId}`);
        console.log('🔄 API Response:', response.data);
        console.log('🔄 Response structure:', {
          success: response.data?.success,
          dataLength: response.data?.data?.length,
          firstOrderStatus: response.data?.data?.[0]?.OrderStatus
        });
        
        if (response.data?.success && response.data?.data) {
          const orders = response.data.data;
          console.log('🔄 Setting orders with statuses:', orders.map(o => ({ 
            id: o._id?.slice(-8), 
            status: o.OrderStatus 
          })));
          setOrders(orders);
          
          // Set first active order as default
          if (orders.length > 0) {
            setActiveOrder(orders[0]);
            console.log('🔄 Set active order:', orders[0]._id?.slice(-8));
          }
        } else {
          console.log('🔄 No orders found or API response format unexpected');
          setOrders([]);
          setActiveOrder(null);
        }
        
      } catch (err) {
        setError('Failed to fetch orders');
        console.error('🔄 Error fetching orders:', err);
        setOrders([]);
        setActiveOrder(null);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [partnerId]);

  // Socket integration is now handled in PartnerDashboard
  // OrderManagementPanel receives updates through onOrderUpdate prop and custom events
  useEffect(() => {
    if (partnerId) {
      console.log('=== ORDER MANAGEMENT PANEL INIT ===');
      console.log('Partner ID:', partnerId);
      console.log('Socket listeners handled by PartnerDashboard');
      console.log('=== END ORDER MANAGEMENT PANEL INIT ===');
    }

    // Listen for custom refresh events from PartnerDashboard
    const handleRefreshOrders = (event) => {
      console.log('🔄 OrderManagementPanel received refresh event:', event.detail);
      console.log('🔄 Fetching fresh orders from API...');
      console.log('🔄 Current orders before refresh:', orders.map(o => ({ id: o._id, status: o.OrderStatus })));
      fetchOrders().then(() => {
        console.log('🔄 Orders after refresh:', orders.map(o => ({ id: o._id, status: o.OrderStatus })));
      });
    };

    window.addEventListener('refreshOrders', handleRefreshOrders);

    return () => {
      window.removeEventListener('refreshOrders', handleRefreshOrders);
    };
  }, [partnerId]);

  // Update order status
  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      // Mock API call - replace with actual API
      console.log(`Updating order ${orderId} to status: ${newStatus}`);
      
      // Emit status update via socket
      socket.emit('update_order_status', {
        orderId,
        status: newStatus,
        partnerId
      });
      
      // Update local state
      setOrders(prev => prev.map(order => 
        order._id === orderId 
          ? { ...order, OrderStatus: newStatus }
          : order
      ));
      
      if (activeOrder?._id === orderId) {
        setActiveOrder(prev => ({ ...prev, OrderStatus: newStatus }));
      }
      
    } catch (error) {
      console.error('Error updating order status:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-50';
      case 'accepted': return 'text-blue-600 bg-blue-50';
      case 'picked_up': return 'text-orange-600 bg-orange-50';
      case 'out_for_delivery': return 'text-purple-600 bg-purple-50';
      case 'out_for_trial': return 'text-purple-600 bg-purple-50';
      case 'delivered': return 'text-green-600 bg-green-50';
      case 'returned': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <FaClock />;
      case 'accepted': return <FaCheckCircle />;
      case 'picked_up': return <FaTruck />;
      case 'out_for_delivery': return <FaTruck />;
      case 'out_for_trial': return <FaTruck />;
      case 'delivered': return <FaCheckCircle />;
      case 'returned': return <FaTimes />;
      default: return <FaBox />;
    }
  };

  const getNextStatus = (currentStatus, orderType) => {
    const statusFlow = {
      'pending': 'accepted',
      'accepted': 'ready_to_pickup',
      'ready_to_pickup': 'picked_up',
      'picked_up': orderType === 'featured' ? 'out_for_trial' : 'out_for_delivery',
      'out_for_trial': ['delivered', 'returned'],
      'out_for_delivery': 'delivered',
      'delivered': null,
      'returned': null
    };
    
    return statusFlow[currentStatus];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <div className="text-red-500 text-4xl mb-4">⚠️</div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Error</h2>
        <p className="text-gray-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Orders List */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Active Orders</h2>
          <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
            {orders.length} orders
          </span>
        </div>
        
        <div className="space-y-3">
          {orders.map((order) => (
            <div
              key={order._id}
              onClick={() => setActiveOrder(order)}
              className={`border rounded-lg p-4 cursor-pointer transition-all ${
                activeOrder?._id === order._id 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-medium">Order #{order._id.slice(-8)}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      order.orderType === 'express' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-purple-100 text-purple-800'
                    }`}>
                      {order.orderType}
                    </span>
                    <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${getStatusColor(order.OrderStatus)}`}>
                      {getStatusIcon(order.OrderStatus)}
                      <span className="capitalize">{order.OrderStatus.replace('_', ' ')}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <FaUser className="text-gray-400" />
                      <span>{order.consumer.name}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <FaPhone className="text-gray-400" />
                      <span>{order.consumer.phone}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <FaMapMarkerAlt className="text-gray-400" />
                      <span>{order.shippingAddress.city}</span>
                    </div>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="font-semibold text-lg">₹{order.totalAmount}</div>
                  <div className="text-sm text-gray-500">
                    {order.items.length} item{order.items.length > 1 ? 's' : ''}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Order Details */}
      {activeOrder && (
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Order Details</h2>
            <div className="flex gap-2">
              {/* Status update buttons */}
              {getNextStatus(activeOrder.OrderStatus, activeOrder.orderType) && (
                <button
                  onClick={() => {
                    const nextStatus = getNextStatus(activeOrder.OrderStatus, activeOrder.orderType);
                    if (Array.isArray(nextStatus)) {
                      // For trial orders, show both options
                      return; // Handle in separate UI
                    } else {
                      updateOrderStatus(activeOrder._id, nextStatus);
                    }
                  }}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm"
                >
                  {getNextStatus(activeOrder.OrderStatus, activeOrder.orderType) === 'out_for_trial' 
                    ? 'Start Trial' 
                    : `Mark as ${getNextStatus(activeOrder.OrderStatus, activeOrder.orderType)?.replace('_', ' ')}`
                  }
                </button>
              )}
              
              {/* Trial decision buttons for featured orders */}
              {activeOrder.orderType === 'featured' && activeOrder.OrderStatus === 'out_for_trial' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => updateOrderStatus(activeOrder._id, 'delivered')}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm"
                  >
                    Customer Accepted
                  </button>
                  <button
                    onClick={() => updateOrderStatus(activeOrder._id, 'returned')}
                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm"
                  >
                    Customer Rejected
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Order Items */}
          <div className="mb-4">
            <h3 className="font-medium text-gray-900 mb-2">Items</h3>
            <div className="space-y-2">
              {activeOrder.items.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">{item.productName}</p>
                    {item.variant && (
                      <p className="text-sm text-gray-600">
                        {item.variant.size && `Size: ${item.variant.size}`}
                        {item.variant.size && item.variant.color && ' • '}
                        {item.variant.color && `Color: ${item.variant.color}`}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="font-medium">Qty: {item.quantity}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery Address */}
          <div className="mb-4">
            <h3 className="font-medium text-gray-900 mb-2">Delivery Address</h3>
            <div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-600">
              <p>{activeOrder.shippingAddress.addressLine1}</p>
              {activeOrder.shippingAddress.addressLine2 && <p>{activeOrder.shippingAddress.addressLine2}</p>}
              <p>{activeOrder.shippingAddress.city}, {activeOrder.shippingAddress.state} - {activeOrder.shippingAddress.postalCode}</p>
            </div>
          </div>

          {/* Special instructions for featured orders */}
          {activeOrder.orderType === 'featured' && (
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <h3 className="font-medium text-purple-900 mb-2">Try-at-Home Instructions</h3>
              <ul className="text-sm text-purple-700 space-y-1">
                <li>• Wait for 10 minutes while customer tries items</li>
                <li>• Collect payment only if customer accepts</li>
                <li>• Return items immediately if customer rejects</li>
                <li>• Update status accordingly in system</li>
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Live Location Tracker */}
      {activeOrder && (
        <LiveLocationTracker
          partnerId={partnerId}
          currentOrder={activeOrder}
          isTracking={isTracking}
          setIsTracking={setIsTracking}
          onLocationUpdate={(location) => {
            console.log('Location updated:', location);
          }}
        />
      )}
    </div>
  );
};

export default OrderManagementPanel;
