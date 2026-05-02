import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Polyline } from 'react-leaflet';
import { FaTruck, FaClock, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import L from 'leaflet';
import "leaflet/dist/leaflet.css";
import socketService from '../utils/socket';
import api from '../utils/api';

// Fix default marker icon issue
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom delivery partner icon
const deliveryIcon = L.divIcon({
  html: `<div style="background: #3B82F6; color: white; border-radius: 50%; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; font-size: 20px;">🚚</div>`,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
  popupAnchor: [0, -20],
});

const LiveDeliveryTracker = ({ orderId, orderType, status, userLocation }) => {
  console.log('🔧 LiveDeliveryTracker mounting with:', { orderId, orderType, status, userLocation });
  
  const [partnerLocation, setPartnerLocation] = useState(null);
  const [currentStatus, setCurrentStatus] = useState(status);
  const [isTracking, setIsTracking] = useState(false);
  const [path, setPath] = useState([]);
  const [eta, setEta] = useState(null);
  const [error, setError] = useState(null);
  const mapRef = useRef(null);

  // Check if tracking is eligible
  const isEligibleForTracking = () => {
    const eligible = (
      (orderType === 'express' || orderType === 'featured') &&
      ['picked_up', 'out_for_delivery', 'out_for_trial'].includes(currentStatus)
    );
    console.log('🔧 Tracking eligibility check:', {
      orderType,
      currentStatus,
      eligible,
      condition1: orderType === 'express' || orderType === 'featured',
      condition2: ['picked_up', 'out_for_delivery', 'out_for_trial'].includes(currentStatus)
    });
    return eligible;
  };

  // Initialize socket and start tracking
  useEffect(() => {
    console.log('🔧 LiveDeliveryTracker useEffect triggered:', { orderId, eligible: isEligibleForTracking() });
    
    if (!orderId || !isEligibleForTracking()) {
      console.log('🔧 Tracking not started - missing orderId or not eligible');
      return;
    }

    const socket = socketService.connect();
    console.log('🔧 Socket instance created:', socket.id);

    // Subscribe to order updates
    console.log('🔧 Subscribing to order updates for:', orderId);
    socketService.subscribeToOrder(orderId, {
      onLocationUpdate: (data) => {
        console.log('🔍 Client received location update:', data);
        if (data.delivery_partner_location) {
          const newLocation = [data.delivery_partner_location.lat, data.delivery_partner_location.lng];
          console.log('🔧 Setting partner location to:', newLocation);
          setPartnerLocation(newLocation);
          
          // Update path
          setPath(prev => [...prev, newLocation]);
          
          // Update map view to follow partner
          if (mapRef.current && newLocation) {
            mapRef.current.setView(newLocation, 15);
          }
        }
      },
      onStatusUpdate: (data) => {
        console.log('🔍 Client received status update:', data);
        setCurrentStatus(data.status);
      },
      onUpdate: (data) => {
        console.log('🔍 Client received order update:', data);
        if (data.status) setCurrentStatus(data.status);
        if (data.delivery_partner_location) {
          const newLocation = [data.delivery_partner_location.lat, data.delivery_partner_location.lng];
          setPartnerLocation(newLocation);
        }
      }
    });

    setIsTracking(true);

    // Test: Simulate partner location updates
    const testLocationUpdate = () => {
      console.log('🧪 Testing partner location update...');
      const testLocation = {
        order_id: orderId,
        delivery_partner_location: {
          lat: 28.387125219893232,
          lng: 79.4068976707882
        },
        partnerId: 'test-partner-123',
        timestamp: new Date().toISOString()
      };
      
      // Simulate receiving location update
      const callbacks = socketService.listeners.get(orderId);
      if (callbacks && callbacks.onLocationUpdate) {
        callbacks.onLocationUpdate(testLocation);
      }
    };

    // Add test button to window for manual testing
    window.testLocationUpdate = testLocationUpdate;
    console.log('🧪 Test function available: window.testLocationUpdate()');

    // Cleanup on unmount
    return () => {
      socketService.unsubscribeFromOrder(orderId);
      delete window.testLocationUpdate;
    };
  }, [orderId, orderType, currentStatus]);

  // Calculate ETA based on distance
  useEffect(() => {
    if (partnerLocation && userLocation) {
      const distance = calculateDistance(partnerLocation, userLocation);
      const estimatedMinutes = Math.ceil(distance / 0.5); // Assuming 0.5 km/min average speed
      setEta(estimatedMinutes);
    }
  }, [partnerLocation, userLocation]);

  const calculateDistance = (point1, point2) => {
    const R = 6371; // Earth's radius in km
    const dLat = (point2[0] - point1[0]) * Math.PI / 180;
    const dLon = (point2[1] - point1[1]) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(point1[0] * Math.PI / 180) * Math.cos(point2[0] * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const getStatusMessage = () => {
    switch (currentStatus) {
      case 'pending':
        return 'Preparing your order';
      case 'accepted':
        return 'Order confirmed';
      case 'ready_to_pickup':
        return 'Order ready for pickup';
      case 'picked_up':
        return orderType === 'featured' 
          ? 'Partner is arriving for trial session'
          : 'Partner is on the way';
      case 'out_for_delivery':
        return 'Partner is delivering your order';
      case 'out_for_trial':
        return 'Partner has arrived for trial session';
      case 'delivered':
        return 'Order delivered successfully';
      case 'returned':
        return 'Items returned successfully';
      default:
        return 'Tracking your order';
    }
  };

  const getStatusIcon = () => {
    switch (currentStatus) {
      case 'delivered':
        return <FaCheckCircle className="text-green-500" />;
      case 'returned':
        return <FaExclamationTriangle className="text-orange-500" />;
      default:
        return <FaTruck className="text-blue-500" />;
    }
  };

  // Don't render if not eligible
  if (!isEligibleForTracking()) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
        <div className="text-center">
          <FaClock className="text-4xl text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Order Status</h3>
          <p className="text-gray-600 mb-4">{getStatusMessage()}</p>
          <div className="flex items-center justify-center gap-2">
            {getStatusIcon()}
            <span className="text-sm font-medium capitalize">{currentStatus.replace('_', ' ')}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">Live Tracking</h3>
            <p className="text-blue-100 text-sm">{getStatusMessage()}</p>
          </div>
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            {eta && (
              <span className="bg-white text-blue-600 px-3 py-1 rounded-full text-sm font-medium">
                {eta} min
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Map */}
      <div className="relative">
        <MapContainer
          ref={mapRef}
          center={userLocation || [28.6139, 77.2090]}
          zoom={15}
          style={{ height: '400px', width: '100%' }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          
          {/* User location marker */}
          {userLocation && (
            <Marker 
              position={userLocation}
              icon={L.divIcon({
                html: `<div style="background: #10B981; color: white; border-radius: 50%; width: 30px; height: 30px; display: flex; align-items: center; justify-content: center; font-size: 16px;">🏠</div>`,
                iconSize: [30, 30],
                iconAnchor: [15, 15],
              })}
            />
          )}
          
          {/* Delivery partner marker */}
          {partnerLocation && (
            <Marker 
              position={partnerLocation}
              icon={deliveryIcon}
            />
          )}
          
          {/* Path line */}
          {path.length > 1 && (
            <Polyline
              positions={path}
              color="#3B82F6"
              weight={3}
              opacity={0.7}
              dashArray="5, 10"
            />
          )}
        </MapContainer>

        {/* Tracking indicator */}
        {isTracking && (
          <div className="absolute top-4 left-4 bg-white rounded-lg shadow-lg p-2">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium">Live Tracking</span>
            </div>
          </div>
        )}

        {/* Featured delivery specific info */}
        {orderType === 'featured' && currentStatus === 'out_for_trial' && (
          <div className="absolute top-4 right-4 bg-purple-500 text-white rounded-lg shadow-lg p-3 max-w-xs">
            <p className="text-sm font-medium">Trial Session Active</p>
            <p className="text-xs opacity-90">You have 10 minutes to try your items</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="bg-gray-50 p-4 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            {partnerLocation ? (
              <span>Partner is {Math.round(calculateDistance(partnerLocation, userLocation) * 1000)}m away</span>
            ) : (
              <span>Waiting for partner location...</span>
            )}
          </div>
          {eta && (
            <div className="text-sm font-medium text-gray-900">
              ETA: {eta} minutes
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveDeliveryTracker;
