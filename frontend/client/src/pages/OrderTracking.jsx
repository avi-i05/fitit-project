import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FaMapMarkerAlt, FaTruck, FaCheckCircle, FaClock, FaBox, FaUser, FaPhone } from "react-icons/fa";
import LiveDeliveryTracker from '../components/LiveDeliveryTracker';
import socketService from '../utils/socket';
import api from '../utils/api';

const OrderTracking = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [partnerLocation, setPartnerLocation] = useState(null);
  const [estimatedDelivery, setEstimatedDelivery] = useState(null);

  // Fetch real order data from API
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await api.get(`/orders/order/${orderId}`);
        console.log('🔍 Order data received:', response.data.data);
        setOrder(response.data.data);
        
        // Extract user location from order
        if (response.data.data?.deliveryLocation?.coordinates) {
          const coords = response.data.data.deliveryLocation.coordinates;
          setPartnerLocation([coords[1], coords[0]]); // [lat, lng]
        }
      } catch (error) {
        console.error('Error fetching order:', error);
        setError(error.response?.data?.message || 'Failed to load order details');
        setOrder(null);
      }
      setLoading(false);
    };
    
    fetchOrder();
  }, [orderId]);

  const getStatusColor = (status) => {
    switch (status) {
      case "confirmed": return "text-blue-600 bg-blue-50";
      case "preparing": return "text-yellow-600 bg-yellow-50";
      case "out_for_delivery": return "text-orange-600 bg-orange-50";
      case "delivered": return "text-green-600 bg-green-50";
      default: return "text-gray-600 bg-gray-50";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "confirmed": return <FaClock />;
      case "preparing": return <FaBox />;
      case "out_for_delivery": return <FaTruck />;
      case "delivered": return <FaCheckCircle />;
      default: return <FaClock />;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "confirmed": return "Order Confirmed";
      case "preparing": return "Preparing Your Order";
      case "out_for_delivery": return "Out for Delivery";
      case "delivered": return "Delivered Successfully";
      default: return "Processing";
    }
  };

  const orderTimeline = [
    {
      status: "confirmed",
      title: "Order Confirmed",
      description: "Your order has been received and confirmed",
      time: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
      completed: true
    },
    {
      status: "preparing",
      title: "Order Prepared",
      description: "Your order is being prepared for delivery",
      time: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
      completed: true
    },
    {
      status: "out_for_delivery",
      title: "Out for Delivery",
      description: "Your order is on the way",
      time: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
      completed: true
    },
    {
      status: "delivered",
      title: "Delivered",
      description: "Order delivered successfully",
      time: estimatedDelivery,
      completed: false
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Order Not Found</h1>
          <p className="text-gray-600 mb-8">
            {error || 'The order you\'re looking for doesn\'t exist.'}
          </p>
          <button
            onClick={() => navigate('/orders')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            View All Orders
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Tracking</h1>
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <span>Order ID: #{order.id}</span>
          <span>•</span>
          <span>Placed on {new Date(order.orderDate).toLocaleDateString()}</span>
          {order.isExpressDelivery && (
            <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-semibold">
              Express Delivery
            </span>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Left Column - Live Tracking */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Live Delivery Tracker */}
          <LiveDeliveryTracker
            orderId={order._id || order.id}
            orderType={order.orderType}
            status={order.OrderStatus}
            userLocation={order.deliveryLocation?.coordinates 
              ? [order.deliveryLocation.coordinates[1], order.deliveryLocation.coordinates[0]] 
              : [28.6139, 77.2090]}
          />
          
          {/* Order Status */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-4">Order Status</h2>
            
            <div className={`flex items-center gap-3 p-4 rounded-lg ${getStatusColor(order.OrderStatus)}`}>
              <div className="text-2xl">
                {getStatusIcon(order.OrderStatus)}
              </div>
              <div>
                <div className="font-semibold text-lg">{getStatusText(order.OrderStatus)}</div>
                <div className="text-sm opacity-75">
                  {order.status === "out_for_delivery" && partnerLocation && 
                    `Estimated arrival in ${Math.max(0, Math.floor((new Date(partnerLocation.estimatedArrival) - new Date()) / (1000 * 60)))} minutes`
                  }
                  {order.status === "delivered" && "Delivered successfully"}
                  {order.status === "preparing" && "Your order is being prepared"}
                  {order.status === "confirmed" && "Order confirmed and preparing"}
                </div>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-4">Order Timeline</h2>
            
            <div className="space-y-4">
              {orderTimeline.map((event, index) => (
                <div key={event.status} className="flex gap-4">
                  {/* Timeline Line */}
                  <div className="flex flex-col items-center">
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center ${
                      event.completed 
                        ? getStatusColor(event.status) 
                        : "bg-gray-200 text-gray-400"
                    }`}>
                      {event.completed ? (
                        <div className="w-2 h-2 rounded-full bg-current"></div>
                      ) : (
                        <div className="w-2 h-2 rounded-full bg-gray-300"></div>
                      )}
                    </div>
                    {index < orderTimeline.length - 1 && (
                      <div className={`w-0.5 h-16 ${
                        event.completed ? "bg-green-500" : "bg-gray-300"
                      }`}></div>
                    )}
                  </div>
                  
                  {/* Event Details */}
                  <div className={`flex-1 pb-4 ${!event.completed ? "opacity-50" : ""}`}>
                    <div className="font-semibold text-gray-900">{event.title}</div>
                    <div className="text-sm text-gray-600 mb-1">{event.description}</div>
                    <div className="text-xs text-gray-500">
                      {new Date(event.time).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - Partner Location & Order Details */}
        <div className="space-y-6">
          
          {/* Logistic Partner Location */}
          {partnerLocation && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <FaMapMarkerAlt className="text-blue-600" />
                Delivery Partner
              </h2>
              
              <div className="space-y-3">
                {/* Partner Info */}
                <div className="flex items-center gap-3 pb-3 border-b">
                  {partnerLocation?.vehicle?.driver?.photo ? (
                    <img
                      src={partnerLocation.vehicle.driver.photo}
                      alt={partnerLocation.vehicle.driver.name || 'Driver'}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                      <FaUser className="text-gray-400" />
                    </div>
                  )}
                  <div>
                    <div className="font-semibold">{partnerLocation?.vehicle?.driver?.name || 'Delivery Partner'}</div>
                    <div className="text-sm text-gray-600">{partnerLocation?.name || 'Logistics Partner'}</div>
                  </div>
                </div>

                {/* Vehicle Info */}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Vehicle</span>
                  <span className="font-medium">
                    {partnerLocation?.vehicle?.type ? (partnerLocation.vehicle.type === "Motorcycle" ? "🏍 Motorcycle" : "🚚 Van") : "🚚 Van"}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Vehicle Number</span>
                  <span className="font-medium">{partnerLocation?.vehicle?.number || 'N/A'}</span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Phone</span>
                  <span className="font-medium">{partnerLocation?.phone || 'N/A'}</span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Current Location</span>
                  <span className="font-medium">{partnerLocation?.currentLocation?.address || 'Tracking...'}</span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Estimated Arrival</span>
                  <span className="font-medium">
                    {partnerLocation?.estimatedArrival 
                      ? new Date(partnerLocation.estimatedArrival).toLocaleTimeString()
                      : 'Calculating...'
                    }
                  </span>
                </div>

              {/* Contact */}
              <div className="pt-3 border-t">
                  <div className="text-sm text-gray-600 mb-2">Contact Driver</div>
                  <a
                    href={`tel:${partnerLocation?.vehicle?.driver?.phone || '0000000000'}`}
                    className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <FaPhone />
                    Call Driver
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* Order Summary */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
            
            <div className="space-y-3">
              {order.items.map((item, index) => (
                <div key={index} className="flex gap-3 pb-3 border-b last:border-b-0">
                  <div className="w-12 h-12 bg-gray-100 rounded flex-shrink-0">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.productName}
                        className="w-full h-full object-cover rounded"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-200 rounded flex items-center justify-center">
                        <span className="text-xs text-gray-500">No Img</span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">{item.productName}</div>
                    <div className="text-xs text-gray-600">{item.variantInfo}</div>
                    <div className="text-xs text-gray-600">Qty: {item.quantity}</div>
                  </div>
                  <div className="text-sm font-semibold">Rs.{item.price * item.quantity}</div>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-3 border-t">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal ({order.items.length} items)</span>
                <span>Rs.{order.totalAmount}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Delivery</span>
                <span className="text-green-600 font-medium">Free</span>
              </div>
              <div className="flex justify-between font-semibold text-lg pt-2 border-t">
                <span>Total</span>
                <span>Rs.{order.totalAmount}</span>
              </div>
            </div>
          </div>

          {/* Delivery Address */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-4">Delivery Address</h2>
            
            <div className="space-y-2 text-sm">
              <div className="font-medium">{order.shippingAddress?.name || 'Delivery Address'}</div>
              <div>{order.shippingAddress?.addressLine1 || ''}</div>
              <div>{order.shippingAddress?.city || ''}, {order.shippingAddress?.state || ''} - {order.shippingAddress?.postalCode || order.shippingAddress?.zipCode || ''}</div>
              <div>{order.shippingAddress?.phone || ''}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;
