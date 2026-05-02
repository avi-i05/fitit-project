import { useState, useEffect } from "react";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Orders() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user) {
      fetchOrders();
    }
  }, [user]);

  const fetchOrders = async () => {
    if (!user) {
      setError("Please login to view your orders");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await api.get(`/orders/consumer/${user._id}`);

      console.log('Orders API response:', response);

      if (response.data && response.data.data) {
        setOrders(response.data.data);
      } else if (response.data && Array.isArray(response.data)) {
        setOrders(response.data);
      } else {
        console.log('Unexpected response structure:', response);
        setOrders([]);
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError(err.response?.data?.message || err.message || 'Failed to load orders');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    if (!status) {
      return 'bg-gray-100 text-gray-800';
    }
    switch (status.toLowerCase()) {
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'processing':
      case 'pending':
        return 'bg-blue-100 text-blue-800';
      case 'picked_up':
      case 'out_for_delivery':
      case 'out_for_trial':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
      case 'returned':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleTrackOrder = (orderId) => {
    navigate(`/order-tracking/${orderId}`);
  };

  const handleSimulateStatusUpdate = async (orderId, newStatus) => {
    try {
      // This is for testing purposes - in real app this would be done by backend
      console.log(`Simulating status update for order ${orderId} to ${newStatus}`);
      
      // Update local state for immediate UI feedback
      setOrders(prev => prev.map(order => 
        order._id === orderId 
          ? { ...order, OrderStatus: newStatus }
          : order
      ));
      
      // In real app, you would call API to update status
      // await api.patch(`/orders/update-status/${orderId}`, { status: newStatus });
      
    } catch (error) {
      console.error('Error updating order status:', error);
    }
  };

  const isEligibleForTracking = (order) => {
    return (order.orderType === 'express' || order.orderType === 'featured') &&
           ['picked_up', 'out_for_delivery', 'out_for_trial'].includes(order.OrderStatus);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex justify-center items-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold mb-4">Error Loading Orders</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={fetchOrders}
            className="bg-black text-white px-6 py-2 rounded-lg hover:bg-gray-800"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">My Orders</h1>

      {!user ? (
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold mb-4">Please Login</h2>
          <p className="text-gray-600 mb-6">You need to login to view your orders</p>
          <a 
            href="/auth"
            className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 inline-block"
          >
            Login
          </a>
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold mb-4">No Orders Found</h2>
          <p className="text-gray-600 mb-6">You haven't placed any orders yet</p>
          <a 
            href="/AllProducts"
            className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 inline-block"
          >
            Start Shopping
          </a>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order._id} className="border rounded-lg p-6 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold">Order #{order._id}</h3>
                  <p className="text-gray-600">Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
                  {order.seller && (
                    <p className="text-gray-600">Seller: {order.seller.fullName || order.seller.email}</p>
                  )}
                </div>
                <div className="text-right">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.OrderStatus || order.orderStatus || order.status)}`}>
                    {(order.OrderStatus || order.orderStatus || order.status)?.charAt(0).toUpperCase() + (order.OrderStatus || order.orderStatus || order.status)?.slice(1)}
                  </span>
                  <p className="text-lg font-semibold mt-2">₹{order.totalAmount || 0}</p>
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-medium mb-3">Order Items</h4>
                <div className="space-y-3">
                  {order.items && order.items.map((item, index) => (
                    <div key={index} className="flex items-center space-x-4">
                      <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center">
                        <span className="text-gray-500 text-xs">No Image</span>
                      </div>
                      <div className="flex-1">
                        <h5 className="font-medium">{item.product?.productName || 'Product'}</h5>
                        <p className="text-gray-600">Quantity: {item.quantity || 0}</p>
                        {item.variant && (
                          <p className="text-gray-600 text-sm">
                            Variant: {item.variant}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-medium">₹{item.product?.price || 0}</p>
                        <p className="text-gray-600">₹{(item.product?.price || 0) * (item.quantity || 0)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {order.shippingAddress && (
                <div className="border-t pt-4 mt-4">
                  <h4 className="font-medium mb-2">Shipping Address</h4>
                  <p className="text-gray-600 text-sm">
                    {order.shippingAddress.addressLine1 && `${order.shippingAddress.addressLine1}, `}
                    {order.shippingAddress.city && `${order.shippingAddress.city}, `}
                    {order.shippingAddress.state && `${order.shippingAddress.state} `}
                    {order.shippingAddress.postalCode || order.shippingAddress.zipCode}
                  </p>
                </div>
              )}

              <div className="flex justify-end space-x-4 mt-4 pt-4 border-t">
                <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                  View Details
                </button>
                <button 
                  onClick={() => handleTrackOrder(order._id)}
                  className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
                >
                  Track Order
                </button>
              </div>

              {/* Testing Controls - Remove in production */}
              <div className="mt-4 pt-4 border-t border-blue-200">
                <div className="bg-blue-50 p-3 rounded-lg">
                  <h5 className="font-medium text-blue-900 mb-2">Testing Controls</h5>
                  <div className="flex flex-wrap gap-2">
                    {order.OrderStatus === 'pending' && (
                      <button
                        onClick={() => handleSimulateStatusUpdate(order._id, 'picked_up')}
                        className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
                      >
                        Simulate Pickup
                      </button>
                    )}
                    {order.OrderStatus === 'picked_up' && (
                      <button
                        onClick={() => handleSimulateStatusUpdate(order._id, 'out_for_delivery')}
                        className="px-3 py-1 bg-yellow-500 text-white rounded text-sm hover:bg-yellow-600"
                      >
                        Simulate Out for Delivery
                      </button>
                    )}
                    {order.OrderStatus === 'out_for_delivery' && (
                      <button
                        onClick={() => handleSimulateStatusUpdate(order._id, 'delivered')}
                        className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600"
                      >
                        Simulate Delivered
                      </button>
                    )}
                    {order.orderType === 'standard' && (
                      <button
                        onClick={() => handleSimulateStatusUpdate(order._id, 'express')}
                        className="px-3 py-1 bg-purple-500 text-white rounded text-sm hover:bg-purple-600"
                      >
                        Change to Express
                      </button>
                    )}
                    {order.orderType === 'standard' && (
                      <button
                        onClick={() => handleSimulateStatusUpdate(order._id, 'featured')}
                        className="px-3 py-1 bg-purple-500 text-white rounded text-sm hover:bg-purple-600"
                      >
                        Change to Featured
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-blue-700 mt-2">
                    {isEligibleForTracking(order) 
                      ? "✅ This order is eligible for live tracking" 
                      : "❌ Change to Express/Featured and status to 'picked_up' to enable tracking"}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
