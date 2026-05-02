import React from 'react';
import LiveDeliveryTracker from './LiveDeliveryTracker';

/**
 * Integration component for Live Delivery Tracking
 * 
 * USAGE EXAMPLES:
 * 
 * 1. In Order Details Page:
 * <LiveDeliveryTracker
 *   orderId={order._id}
 *   orderType={order.orderType}
 *   status={order.OrderStatus}
 *   userLocation={userLocation}
 * />
 * 
 * 2. In Orders List (for active orders):
 * {order.orderType !== 'standard' && ['picked_up', 'out_for_delivery', 'out_for_trial'].includes(order.OrderStatus) && (
 *   <LiveDeliveryTracker
 *     orderId={order._id}
 *     orderType={order.orderType}
 *     status={order.OrderStatus}
 *     userLocation={getUserLocation(order)}
 *   />
 * )}
 * 
 * 3. Standalone Tracking Page:
 * // Use OrderTracking.jsx which already integrates this component
 */

const DeliveryTrackingIntegration = ({ children }) => {
  return (
    <div className="space-y-4">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">Live Delivery Tracking Integration</h3>
        <p className="text-sm text-blue-700 mb-3">
          This component provides Blinkit-like live tracking for Express and Featured deliveries.
        </p>
        
        <div className="bg-white rounded-lg p-3 text-sm">
          <h4 className="font-medium mb-2">Features:</h4>
          <ul className="list-disc list-inside space-y-1 text-gray-700">
            <li>Real-time partner location tracking</li>
            <li>Interactive map with smooth animations</li>
            <li>ETA calculation and updates</li>
            <li>Special handling for Featured (try-at-home) deliveries</li>
            <li>Automatic socket cleanup on unmount</li>
            <li>Fallback to basic status for non-eligible orders</li>
          </ul>
        </div>
        
        <div className="bg-white rounded-lg p-3 text-sm mt-3">
          <h4 className="font-medium mb-2">Required Props:</h4>
          <ul className="list-disc list-inside space-y-1 text-gray-700">
            <li><code>orderId</code> - Order ID for socket subscription</li>
            <li><code>orderType</code> - "express" or "featured" for tracking</li>
            <li><code>status</code> - Current order status</li>
            <li><code>userLocation</code> - [lat, lng] coordinates array</li>
          </ul>
        </div>
        
        <div className="bg-white rounded-lg p-3 text-sm mt-3">
          <h4 className="font-medium mb-2">Socket Events:</h4>
          <ul className="list-disc list-inside space-y-1 text-gray-700">
            <li><code>join_order_room</code> - Subscribe to order updates</li>
            <li><code>order_update</code> - General order updates</li>
            <li><code>location_update</code> - Partner location updates</li>
            <li><code>status_update</code> - Order status changes</li>
          </ul>
        </div>
      </div>
      
      {children}
    </div>
  );
};

export default DeliveryTrackingIntegration;
