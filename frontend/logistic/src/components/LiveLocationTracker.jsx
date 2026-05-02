import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Polyline } from 'react-leaflet';
import { FaMapMarkerAlt, FaLocationArrow, FaPlay, FaStop, FaRoute } from 'react-icons/fa';
import L from 'leaflet';
import "leaflet/dist/leaflet.css";
import { socket, updateLiveLocation, connectSocket, disconnectSocket } from '../socket/socket';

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

// Custom partner icon
const partnerIcon = L.divIcon({
  html: `<div style="background: #3B82F6; color: white; border-radius: 50%; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; font-size: 20px;">🚚</div>`,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
  popupAnchor: [0, -20],
});

// Destination icon
const destinationIcon = L.divIcon({
  html: `<div style="background: #10B981; color: white; border-radius: 50%; width: 35px; height: 35px; display: flex; align-items: center; justify-content: center; font-size: 18px;">📍</div>`,
  iconSize: [35, 35],
  iconAnchor: [17, 17],
  popupAnchor: [0, -17],
});

const LiveLocationTracker = ({ 
  partnerId, 
  currentOrder, 
  onLocationUpdate,
  isTracking = false,
  setIsTracking 
}) => {
  const [currentLocation, setCurrentLocation] = useState(null);
  const [destination, setDestination] = useState(null);
  const [path, setPath] = useState([]);
  const [isLiveTracking, setIsLiveTracking] = useState(isTracking);
  const [trackingInterval, setTrackingInterval] = useState(null);
  const [distance, setDistance] = useState(0);
  const [estimatedTime, setEstimatedTime] = useState(0);
  const mapRef = useRef(null);

  // Get current location
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setCurrentLocation(location);
          
          // Send location to server
          if (isLiveTracking && partnerId) {
            updateLiveLocation(partnerId, location, currentOrder?._id);
          }
          
          // Update parent component
          onLocationUpdate?.(location);
        },
        (error) => {
          console.error('Error getting location:', error);
          // Fallback to default location
          const fallbackLocation = { lat: 28.6139, lng: 77.2090 };
          setCurrentLocation(fallbackLocation);
        },
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0
        }
      );
    }
  };

  // Calculate distance and ETA
  useEffect(() => {
    if (currentLocation && destination) {
      const dist = calculateDistance(currentLocation, destination);
      setDistance(dist);
      
      // Estimate time (assuming average speed of 30 km/h in city)
      const time = (dist / 30) * 60; // minutes
      setEstimatedTime(Math.round(time));
    }
  }, [currentLocation, destination]);

  const calculateDistance = (point1, point2) => {
    const R = 6371; // Earth's radius in km
    const dLat = (point2.lat - point1.lat) * Math.PI / 180;
    const dLon = (point2.lng - point1.lng) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(point1.lat * Math.PI / 180) * Math.cos(point2.lat * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // Start live tracking
  const startTracking = () => {
    if (!partnerId) return;
    
    connectSocket(partnerId);
    setIsLiveTracking(true);
    setIsTracking?.(true);
    
    // Get initial location
    getCurrentLocation();
    
    // Set up interval for continuous tracking
    const interval = setInterval(() => {
      getCurrentLocation();
    }, 5000); // Update every 5 seconds
    
    setTrackingInterval(interval);
  };

  // Stop live tracking
  const stopTracking = () => {
    if (trackingInterval) {
      clearInterval(trackingInterval);
      setTrackingInterval(null);
    }
    
    setIsLiveTracking(false);
    setIsTracking?.(false);
    disconnectSocket();
  };

  // Set destination from current order
  useEffect(() => {
    if (currentOrder?.deliveryLocation?.coordinates) {
      const coords = currentOrder.deliveryLocation.coordinates;
      setDestination({
        lat: coords[1], // latitude
        lng: coords[0]  // longitude
      });
    }
  }, [currentOrder]);

  // Update path when location changes
  useEffect(() => {
    if (currentLocation) {
      setPath(prev => [...prev, currentLocation]);
      
      // Center map on current location
      if (mapRef.current) {
        mapRef.current.setView(currentLocation, 15);
      }
    }
  }, [currentLocation]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (trackingInterval) {
        clearInterval(trackingInterval);
      }
      disconnectSocket();
    };
  }, [trackingInterval]);

  // Get initial location on mount
  useEffect(() => {
    getCurrentLocation();
  }, []);

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">Live Location Tracking</h3>
            <p className="text-blue-100 text-sm">
              {currentOrder ? `Order #${currentOrder._id?.slice(-8)}` : 'No active order'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {isLiveTracking && (
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-sm">Live</span>
              </div>
            )}
            <div className="flex gap-2">
              {!isLiveTracking ? (
                <button
                  onClick={startTracking}
                  disabled={!partnerId}
                  className="bg-green-500 hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm"
                >
                  <FaPlay />
                  Start
                </button>
              ) : (
                <button
                  onClick={stopTracking}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm"
                >
                  <FaStop />
                  Stop
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Map */}
      <div className="relative">
        <MapContainer
          ref={mapRef}
          center={currentLocation || [28.6139, 77.2090]}
          zoom={15}
          style={{ height: '400px', width: '100%' }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          
          {/* Current location marker */}
          {currentLocation && (
            <Marker 
              position={currentLocation}
              icon={partnerIcon}
            />
          )}
          
          {/* Destination marker */}
          {destination && (
            <Marker 
              position={destination}
              icon={destinationIcon}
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

        {/* Location indicator */}
        {currentLocation && (
          <div className="absolute top-4 left-4 bg-white rounded-lg shadow-lg p-2">
            <div className="flex items-center gap-2">
              <FaLocationArrow className="text-blue-500" />
              <span className="text-sm font-medium">
                {isLiveTracking ? 'Tracking Active' : 'Location Fixed'}
              </span>
            </div>
          </div>
        )}

        {/* Route info */}
        {destination && currentLocation && (
          <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg p-3 max-w-xs">
            <div className="flex items-center gap-2 mb-2">
              <FaRoute className="text-blue-500" />
              <span className="text-sm font-medium">Route Info</span>
            </div>
            <div className="text-xs text-gray-600">
              <div>Distance: {distance.toFixed(2)} km</div>
              <div>ETA: {estimatedTime} min</div>
              <div>Status: {isLiveTracking ? 'En Route' : 'Stopped'}</div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="bg-gray-50 p-4 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            {currentLocation ? (
              <span>Current: {currentLocation.lat.toFixed(4)}, {currentLocation.lng.toFixed(4)}</span>
            ) : (
              <span>Getting location...</span>
            )}
          </div>
          <div className="text-sm text-gray-600">
            {destination ? (
              <span>Destination: {distance.toFixed(1)} km away</span>
            ) : (
              <span>No destination set</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveLocationTracker;
