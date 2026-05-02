import { useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { LogOut, User, MapPin, Truck, Phone, Mail, Clock, ShieldCheck, Map as MapIcon, ChevronRight, Navigation, LayoutDashboard, Package, ExternalLink, Menu, X, List, Layers, Minimize2, Maximize2 } from "lucide-react";
import AuthContext from "../context/Auth/AuthContext";
import toast from "react-hot-toast";
import { updateLiveLocation } from "../socket/socket";
import API from "../services/api";
import StatusToggle from "../components/StatusToggle";
import { socket } from "../socket/socket";

import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import polyline from "@mapbox/polyline";

// Fix default marker icon issue in Leaflet with React/Vite
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

// Custom Icons for different entities
const sellerIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const deliveryIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const partnerIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Helper component to recenter the map dynamically
const RecenterMap = ({ center, zoom, forceCenter }) => {
  const map = useMap();
  useEffect(() => {
    if (center && forceCenter) {
      map.flyTo(center, zoom || map.getZoom(), {
        duration: 1.5,
      });
    }
  }, [center, zoom, forceCenter, map]);
  return null;
};

const DashboardPage = () => {
  const { user, logout, updateUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [isSharingLocation, setIsSharingLocation] = useState(false);
  const [nearbyOrders, setNearbyOrders] = useState([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [currentCoords, setCurrentCoords] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [partnerToPickupRoute, setPartnerToPickupRoute] = useState(null);
  const [pickupToDeliveryRoute, setPickupToDeliveryRoute] = useState(null);
  const [routeInfo, setRouteInfo] = useState({ distance: 0, duration: 0, steps: [] });
  const [forceRecenter, setForceRecenter] = useState(false);
  const [orderStatus, setOrderStatus] = useState({});
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [mobileView, setMobileView] = useState("map"); // 'map' or 'orders'
  const [isRouteMinimized, setIsRouteMinimized] = useState(false);

  // Restore active order on refresh
  useEffect(() => {
    if (user?.currentOrderId) {
      const activeOrder = user.currentOrderId;
      setSelectedOrder(activeOrder);
      setOrderStatus({ [activeOrder._id]: activeOrder.OrderStatus });
      setIsSharingLocation(true); // Auto-online if there's an active order
    }
  }, [user]);

  // Fetch road route from OSRM with steps and duration
  const fetchRouteData = async (start, end) => {
    try {
      const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${start.lng},${start.lat};${end.lng},${end.lat}?overview=full&geometries=polyline&steps=true`);
      const data = await res.json();
      if (data.code === 'Ok' && data.routes.length > 0) {
        const route = data.routes[0];
        return {
          coordinates: polyline.decode(route.geometry),
          distance: (route.distance / 1000).toFixed(1), // km
          duration: Math.round(route.duration / 60), // mins
          steps: route.legs[0].steps.map(step => ({
            instruction: `${step.maneuver.type} ${step.name || ''}`.trim(),
            distance: step.distance
          }))
        };
      }
    } catch (err) {
      console.error("Route fetch failed:", err);
    }
    return null;
  };

  // Update routes when selection or position changes
  useEffect(() => {
    const updateRoutes = async () => {
      if (!selectedOrder) {
        setPickupToDeliveryRoute(null);
        setRouteInfo({ distance: 0, duration: 0, steps: [] });
        return;
      }

      console.log('🔍 Selected order data:', selectedOrder);
      console.log('🔍 Pickup location:', selectedOrder.pickupLocation);
      console.log('🔍 Delivery location:', selectedOrder.deliveryLocation);
      
      const pickup = {
        lng: selectedOrder.pickupLocation.coordinates[0],
        lat: selectedOrder.pickupLocation.coordinates[1]
      };
      const delivery = {
        lng: selectedOrder.deliveryLocation.coordinates[0],
        lat: selectedOrder.deliveryLocation.coordinates[1]
      };
      
      console.log('🔍 Parsed pickup coords:', pickup);
      console.log('🔍 Parsed delivery coords:', delivery);

      const currentStatus = orderStatus[selectedOrder._id] || selectedOrder.OrderStatus;

      if (currentCoords && (currentStatus === 'pending' || currentStatus === 'accepted' || currentStatus === 'ready_to_pickup')) {
        const data = await fetchRouteData(currentCoords, pickup);
        if (data) {
          setPartnerToPickupRoute(data.coordinates);
          setRouteInfo({ distance: data.distance, duration: data.duration, steps: data.steps, type: 'Pickup' });
        }
      } else {
        setPartnerToPickupRoute(null);
      }

      if (currentStatus === 'picked_up' || currentStatus === 'out_for_delivery') {
        const data = await fetchRouteData(pickup, delivery);
        if (data) {
          setPickupToDeliveryRoute(data.coordinates);
          setRouteInfo({ distance: data.distance, duration: data.duration, steps: data.steps, type: 'Delivery' });
        }
      } else {
        setPickupToDeliveryRoute(null);
      }
    };

    updateRoutes();
  }, [selectedOrder, currentCoords, orderStatus]);

  const fetchNearbyOrders = async (lat, lng) => {
    setIsLoadingOrders(true);
    try {
      const response = await API.get(`/nearby-orders?lat=${lat}&lng=${lng}`);
      console.log(response.data);
      if (response.data.success) {
        setNearbyOrders(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching nearby orders:", error);
      toast.error("Could not fetch nearby orders");
    } finally {
      setIsLoadingOrders(false);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      const updateData = { status };
      
      // When confirming pickup, include current location
      if (status === 'picked_up' && currentCoords) {
        updateData.pickupLocation = {
          type: 'Point',
          coordinates: [currentCoords.lng, currentCoords.lat]
        };
        updateData.pickupTime = new Date();
        console.log('📍 Including pickup location in update:', updateData.pickupLocation);
      }
      
      // When starting delivery, include current location as delivery start
      if (status === 'out_for_delivery' && currentCoords) {
        updateData.deliveryStartTime = new Date();
        console.log('🚚 Starting delivery at:', currentCoords);
      }
      
      console.log('📤 Sending order status update:', updateData);
      const response = await API.patch(`/update-order-status/${orderId}`, updateData);
      if (response.data.success) {
        setOrderStatus(prev => ({ ...prev, [orderId]: status }));
        toast.success(`Order ${status.replace('_', ' ')}`);

        // Refresh user data after order update (to update currentOrderId, etc.)
        const meRes = await API.get("/me");
        if (meRes.data.success) {
          updateUser(meRes.data.data);
        }

        if (selectedOrder?._id === orderId) {
          setSelectedOrder(prev => ({ ...prev, OrderStatus: status }));
        }
      }
    } catch (error) {
      console.error("Error updating order status:", error);
      toast.error("Failed to update order status");
    }
  };

  // Socket listeners are now handled centrally in PartnerDashboard
  // DashboardPage receives updates through props or events
  useEffect(() => {
    if (!user) return;

    // Listen for custom refresh events from PartnerDashboard
    const handleOrderStatusUpdate = (event) => {
      const updatedOrder = event.detail;
      console.log('📡 DashboardPage received order status update:', updatedOrder);
      
      // Update nearby orders if this order is in the list
      setNearbyOrders(prev => 
        prev.map(order => 
          order._id === updatedOrder._id ? updatedOrder : order
        )
      );

      // Update selected order if it's the current one
      if (selectedOrder?._id === updatedOrder._id) {
        setSelectedOrder(updatedOrder);
        setOrderStatus(prev => ({ ...prev, [updatedOrder._id]: updatedOrder.OrderStatus }));
      }

      // Show toast notification
      toast.success(`Order #${updatedOrder._id?.slice(-6)?.toUpperCase()} is now ${updatedOrder.OrderStatus}`);
    };

    window.addEventListener('orderStatusUpdate', handleOrderStatusUpdate);

    return () => {
      window.removeEventListener('orderStatusUpdate', handleOrderStatusUpdate);
    };
  }, [user, selectedOrder]);

  useEffect(() => {
    let watchId;
    if (isSharingLocation && user) {
      if ("geolocation" in navigator) {
        watchId = navigator.geolocation.watchPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            setCurrentCoords({ lat: latitude, lng: longitude });
            updateLiveLocation(user._id, { lat: latitude, lng: longitude });
            fetchNearbyOrders(latitude, longitude);
          },
          (error) => {
            console.error("Error watching location:", error);
            toast.error("Failed to get location. Please enable GPS.");
            setIsSharingLocation(false);
          },
          { enableHighAccuracy: true, maximumAge: 10000 }
        );
      } else {
        toast.error("Geolocation is not supported by your browser.");
        setIsSharingLocation(false);
      }
    }
    return () => { if (watchId) navigator.geolocation.clearWatch(watchId); };
  }, [isSharingLocation, user]);

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
  };

  if (!user) return null;

  const stats = [
    { label: "Deliveries", value: "124", icon: Truck, color: "blue" },
    { label: "Active Hours", value: "342h", icon: Clock, color: "green" },
    { label: "Rating", value: "4.9/5", icon: ShieldCheck, color: "purple" },
  ];

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 flex flex-col md:flex-row overflow-hidden relative font-sans selection:bg-blue-100 selection:text-blue-700">
      {/* Mobile Top Header (Status Toggle) - Enhanced with Glassmorphism */}
      <div className="md:hidden bg-white/80 backdrop-blur-xl border-b border-slate-200/60 p-4 flex justify-between items-center z-50 sticky top-0">
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="p-2.5 bg-slate-100 text-slate-600 rounded-2xl active:scale-95 transition-all"
        >
          <Menu size={20} />
        </button>

        <div className="flex items-center gap-3">
          <StatusToggle />
          
          <div className="flex bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200/50">
            <button
              onClick={() => setMobileView("map")}
              className={`px-5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 ${mobileView === 'map' ? 'bg-white text-blue-600 shadow-sm ring-1 ring-black/5' : 'text-slate-500'}`}
            >
              Map
            </button>
            <button
              onClick={() => setMobileView("orders")}
              className={`px-5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 ${mobileView === 'orders' ? 'bg-white text-blue-600 shadow-sm ring-1 ring-black/5' : 'text-slate-500'}`}
            >
              Orders
            </button>
          </div>
        </div>
      </div>

      {/* Sidebar / Mobile Drawer - Enhanced with Glassmorphism and better typography */}
      <AnimatePresence>
        {(isSidebarOpen || window.innerWidth >= 768) && (
          <>
            {/* Mobile Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[2500] md:hidden"
            />

            <motion.aside
              initial={{ x: -300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -300, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className={`fixed md:relative inset-y-0 left-0 w-80 bg-white/95 backdrop-blur-2xl shadow-2xl md:shadow-none border-r border-slate-200/60 z-[3000] md:z-10 flex flex-col`}
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                <div>
                  <h1 className="text-xl font-black text-slate-900 flex items-center gap-2.5 uppercase tracking-tight">
                    <div className="bg-blue-600 p-1.5 rounded-lg text-white">
                      <LayoutDashboard size={18} />
                    </div>
                    Fit It Logistics
                  </h1>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Management Console</p>
                </div>
                <button onClick={() => setIsSidebarOpen(false)} className="md:hidden p-2.5 text-slate-400 hover:bg-slate-50 rounded-2xl transition-colors">
                  <X size={20} />
                </button>
              </div>

              <nav className="flex-1 p-6 space-y-3 overflow-y-auto custom-scrollbar">
                <button
                  onClick={() => { setActiveTab("overview"); setIsSidebarOpen(false); }}
                  className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all duration-300 ${activeTab === "overview" ? "bg-blue-600 text-white shadow-xl shadow-blue-200 scale-[1.02]" : "text-slate-600 hover:bg-slate-50 hover:translate-x-1"}`}
                >
                  <div className="flex items-center gap-3.5">
                    <LayoutDashboard size={20} strokeWidth={activeTab === "overview" ? 2.5 : 2} />
                    <span className="font-black text-sm uppercase tracking-wide">Overview</span>
                  </div>
                  <ChevronRight size={16} className={activeTab === "overview" ? "opacity-100" : "opacity-0"} />
                </button>

                <button
                  onClick={() => { navigate("/history"); setIsSidebarOpen(false); }}
                  className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all duration-300 text-slate-600 hover:bg-slate-50 hover:translate-x-1`}
                >
                  <div className="flex items-center gap-3.5">
                    <Truck size={20} />
                    <span className="font-black text-sm uppercase tracking-wide">History</span>
                  </div>
                  <ChevronRight size={16} className="opacity-0 group-hover:opacity-100" />
                </button>

                <button
                  onClick={() => { navigate("/profile"); setIsSidebarOpen(false); }}
                  className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all duration-300 text-slate-600 hover:bg-slate-50 hover:translate-x-1`}
                >
                  <div className="flex items-center gap-3.5">
                    <User size={20} />
                    <span className="font-black text-sm uppercase tracking-wide">Profile</span>
                  </div>
                  <ChevronRight size={16} className="opacity-0 group-hover:opacity-100" />
                </button>

                <button
                  onClick={() => setIsSharingLocation(!isSharingLocation)}
                  className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all duration-500 mt-6 border-2 ${isSharingLocation ? "bg-emerald-50 text-emerald-700 border-emerald-200/50 shadow-inner" : "bg-slate-50 text-slate-600 border-slate-100 hover:border-blue-200"}`}
                >
                  <div className="flex items-center gap-3.5">
                    <div className={`p-2 rounded-xl ${isSharingLocation ? "bg-emerald-500 text-white animate-pulse" : "bg-slate-200 text-slate-500"}`}>
                      <Navigation size={18} fill={isSharingLocation ? "currentColor" : "none"} />
                    </div>
                    <span className="font-black text-sm uppercase tracking-wide">{isSharingLocation ? "Live Tracking" : "Go Online"}</span>
                  </div>
                  <div className={`w-3 h-3 rounded-full shadow-sm ${isSharingLocation ? "bg-emerald-500 animate-ping" : "bg-slate-300"}`} />
                </button>

                <div className="pt-10 px-2">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 border-b border-slate-100 pb-2">Your Performance</p>
                  <div className="grid grid-cols-1 gap-5">
                    {stats.map(stat => (
                      <div key={stat.label} className="group flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 transition-colors">
                        <div className="flex items-center gap-3.5 text-slate-500">
                          <div className={`p-2 rounded-xl bg-slate-100 group-hover:bg-white transition-colors`}>
                            <stat.icon size={16} />
                          </div>
                          <span className="text-xs font-bold uppercase tracking-wider">{stat.label}</span>
                        </div>
                        <span className="text-sm font-black text-slate-900 tabular-nums">{stat.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </nav>

              <div className="p-6 border-t border-slate-100 bg-slate-50/50">
                <button
                  onClick={handleLogout}
                  className="w-full group flex items-center gap-3.5 p-4 text-rose-500 hover:bg-rose-50 rounded-2xl transition-all font-black text-sm uppercase tracking-widest"
                >
                  <div className="p-2 rounded-xl bg-rose-100 group-hover:bg-rose-500 group-hover:text-white transition-colors">
                    <LogOut size={18} />
                  </div>
                  <span>Sign Out</span>
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header (Desktop Only) - Glassmorphism */}
        <header className="hidden md:flex justify-between items-center px-10 py-8 bg-white/80 backdrop-blur-md border-b border-slate-100">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">Dashboard</h2>
              <span className="px-3 py-1 bg-blue-50 text-blue-600 text-[10px] font-black rounded-full border border-blue-100 tracking-widest">PRO</span>
            </div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-[0.15em] mt-1.5">Welcome back, {user.fullName.split(' ')[0]}</p>
          </div>

          <div className="flex items-center gap-6">
            <StatusToggle />
            
            <div className={`flex items-center gap-3 px-6 py-3 rounded-2xl text-[10px] font-black shadow-sm border-2 transition-all duration-500 ${isSharingLocation ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-slate-50 text-slate-400 border-slate-100"}`}>
              <div className={`w-2.5 h-2.5 rounded-full shadow-sm ${isSharingLocation ? "bg-emerald-500 animate-pulse" : "bg-slate-300"}`} />
              <span className="tracking-[0.2em]">{isSharingLocation ? "NETWORK ACTIVE" : "OFFLINE MODE"}</span>
            </div>

            <div className="h-10 w-px bg-slate-100" />

            <div className="flex items-center gap-4 bg-slate-50 p-2 pr-5 rounded-2xl border border-slate-100">
              <div className="h-10 w-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
                <User size={20} />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-black text-slate-900 leading-none">{user.fullName}</span>
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-1">Fit It Partner</span>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">

          <div className={`flex-1 relative transition-all duration-500 ${mobileView === 'map' ? 'block' : 'hidden md:block'}`}>
            <div className="absolute inset-0 z-0">
              <MapContainer
                center={currentCoords ? [currentCoords.lat, currentCoords.lng] : [28.6139, 77.2090]}
                zoom={13}
                style={{ height: "100%", width: "100%" }}
                zoomControl={false}
                className="grayscale-[0.2] contrast-[1.1]"
              >
                <TileLayer
                  url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                />
                {currentCoords && (
                  <RecenterMap
                    center={[currentCoords.lat, currentCoords.lng]}
                    zoom={15}
                    forceCenter={forceRecenter || (isSharingLocation && !selectedOrder)}
                  />
                )}

                {currentCoords && (
                  <Marker position={[currentCoords.lat, currentCoords.lng]} icon={partnerIcon}>
                    <Popup className="custom-popup">You are here</Popup>
                  </Marker>
                )}

                {nearbyOrders.map((order) => {
                  const pickup = order.pickupLocation?.coordinates;
                  const delivery = order.deliveryLocation?.coordinates;
                  const isSelected = selectedOrder?._id === order._id;
                  const currentStatus = orderStatus[order._id] || order.OrderStatus;
                  if (!isSelected) return null;

                  return (
                    <div key={order._id}>
                      {pickup && (currentStatus === 'pending' || currentStatus === 'accepted' || currentStatus === 'ready_to_pickup') && (
                        <Marker position={[pickup[1], pickup[0]]} icon={sellerIcon}>
                          <Popup>Pickup: {order.seller?.brandName}</Popup>
                        </Marker>
                      )}
                      {delivery && (currentStatus !== 'delivered' && currentStatus !== 'cancelled') && (
                        <Marker position={[delivery[1], delivery[0]]} icon={deliveryIcon}>
                          <Popup>Deliver to: {order.consumer?.displayName}</Popup>
                        </Marker>
                      )}
                      {isSelected && currentStatus !== 'delivered' && (
                        <>
                          {(currentStatus === 'pending' || currentStatus === 'accepted' || currentStatus === 'ready_to_pickup') && (
                            <Polyline positions={partnerToPickupRoute || [[currentCoords.lat, currentCoords.lng], [pickup[1], pickup[0]]]} color="#10b981" weight={6} opacity={0.9} lineJoin="round" />
                          )}
                          {(currentStatus === 'picked_up' || currentStatus === 'out_for_delivery') && (
                            <Polyline positions={pickupToDeliveryRoute || [[pickup[1], pickup[0]], [delivery[1], delivery[0]]]} color="#3b82f6" weight={6} opacity={0.9} lineJoin="round" />
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </MapContainer>
            </div>

            <AnimatePresence>
              {selectedOrder && Number(routeInfo.distance) > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 100, scale: 0.95 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    height: isRouteMinimized ? 'auto' : 'auto'
                  }}
                  exit={{ opacity: 0, y: 100, scale: 0.95 }}
                  transition={{ type: "spring", damping: 20, stiffness: 100 }}
                  className={`absolute bottom-24 md:bottom-auto md:top-8 left-6 right-6 md:left-auto md:right-8 z-[1000] md:w-96 bg-white/90 backdrop-blur-2xl rounded-[2.5rem] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.15)] border border-white/50 overflow-hidden transition-all duration-500`}
                >
                  <div className={`p-7 ${routeInfo.type === 'Pickup' ? 'bg-gradient-to-br from-blue-600 to-indigo-700' : 'bg-gradient-to-br from-emerald-500 to-teal-700'} text-white relative`}>
                    <div className="absolute top-0 right-0 p-8 opacity-10">
                      <Navigation size={80} />
                    </div>
                    <div className="flex justify-between items-center relative z-10">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-2">{routeInfo.type} Mission</p>
                        <h3 className="text-3xl font-black tabular-nums">{routeInfo.duration} <span className="text-lg font-bold opacity-90">min</span></h3>
                        <p className="text-sm font-bold opacity-75 mt-1">{routeInfo.distance} km total</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setIsRouteMinimized(!isRouteMinimized)}
                          className="bg-white/20 hover:bg-white/30 p-4 rounded-3xl transition-all hover:scale-105 active:scale-95 backdrop-blur-md border border-white/20"
                          title={isRouteMinimized ? "Maximize" : "Minimize"}
                        >
                          {isRouteMinimized ? <Maximize2 size={24} /> : <Minimize2 size={24} />}
                        </button>
                        <button
                          onClick={() => {
                            const dest = routeInfo.type === 'Pickup' ? selectedOrder.pickupLocation.coordinates : selectedOrder.deliveryLocation.coordinates;
                            window.open(`https://www.google.com/maps/dir/?api=1&destination=${dest[1]},${dest[0]}&travelmode=driving`, '_blank');
                          }}
                          className="bg-white/20 hover:bg-white/30 p-4 rounded-3xl transition-all hover:scale-105 active:scale-95 backdrop-blur-md border border-white/20"
                        >
                          <ExternalLink size={24} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <AnimatePresence>
                    {!isRouteMinimized && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                      >
                        <div className="max-h-56 overflow-y-auto p-7 space-y-6 bg-white/50 backdrop-blur-sm custom-scrollbar">
                          {routeInfo.steps.map((step, idx) => (
                            <div key={idx} className={`flex gap-5 items-start transition-opacity duration-300 ${idx === 0 ? 'opacity-100' : 'opacity-40'}`}>
                              <div className="relative flex flex-col items-center">
                                <div className={`w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm ${idx === 0 ? 'bg-blue-500 ring-4 ring-blue-100 animate-pulse' : 'bg-slate-300'}`} />
                                {idx !== routeInfo.steps.length - 1 && <div className="w-0.5 h-10 bg-slate-100 mt-1" />}
                              </div>
                              <div className="flex-1 -mt-1">
                                <p className={`text-sm font-black leading-tight uppercase tracking-wide ${idx === 0 ? 'text-slate-900' : 'text-slate-500'}`}>
                                  {step.instruction.replace(/-/g, ' ')}
                                </p>
                                <p className="text-[10px] font-bold text-slate-400 mt-1.5 tabular-nums tracking-widest">{step.distance.toFixed(0)} METERS</p>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="p-6 bg-slate-50/80 backdrop-blur-md border-t border-slate-100 flex gap-4">
                          <button
                            onClick={() => setSelectedOrder(null)}
                            className="flex-1 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] hover:text-rose-500 transition-colors bg-white rounded-2xl border border-slate-200 shadow-sm"
                          >
                            Cancel Navigation
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>

            {currentCoords && (
              <button
                onClick={() => { setForceRecenter(true); setTimeout(() => setForceRecenter(false), 2000); }}
                className="absolute bottom-8 right-8 z-[1000] bg-white text-slate-900 p-5 rounded-[2rem] shadow-2xl hover:bg-slate-50 transition-all hover:scale-110 active:scale-95 border-4 border-white ring-1 ring-slate-200 group"
              >
                <Navigation size={26} className="group-hover:text-blue-600 transition-colors" fill="currentColor" />
              </button>
            )}
          </div>

          <div className={`w-full md:w-[450px] lg:w-[500px] bg-white/95 backdrop-blur-xl border-l border-slate-200/60 flex flex-col z-20 shadow-[-20px_0_50px_-12px_rgba(0,0,0,0.05)] ${mobileView === 'orders' ? 'block' : 'hidden md:block'}`}>
            <div className="p-8 border-b border-slate-100 flex justify-between items-end bg-white/80 backdrop-blur-md sticky top-0 z-10">
              <div>
                <div className="flex items-center gap-3">
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Nearby Shipments</h3>
                  <div className="px-2.5 py-1 bg-blue-100 text-blue-700 text-[10px] font-black rounded-lg animate-pulse">
                    {nearbyOrders.length}
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-2 flex items-center gap-2">
                  <MapPin size={10} className="text-blue-500" /> High-Priority Zone (7km)
                </p>
              </div>
              <button
                onClick={() => currentCoords && fetchNearbyOrders(currentCoords.lat, currentCoords.lng)}
                className="p-3 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-2xl transition-all border border-slate-100"
              >
                <Layers size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto max-h-[calc(100vh-130px)] p-6 space-y-6 pb-32 md:pb-8 bg-slate-50/30">
              {user?.currentOrderId && (
                <div className="mb-8 p-1 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-[2.8rem] shadow-2xl shadow-blue-200">
                  <div className="bg-white rounded-[2.5rem] p-7 overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-6 opacity-5 rotate-12">
                      <Truck size={80} />
                    </div>
                    <div className="relative z-10">
                      <div className="flex justify-between items-start mb-6">
                        <div className="flex flex-col gap-2">
                          <span className={`text-[9px] font-black px-3 py-1.5 rounded-xl uppercase tracking-[0.2em] shadow-lg ${user.currentOrderId.OrderStatus === 'ready_to_pickup' ? 'bg-emerald-600 text-white shadow-emerald-200' : 'bg-blue-600 text-white shadow-blue-200'
                            }`}>
                            {user.currentOrderId.OrderStatus === 'ready_to_pickup' ? 'Ready for Pickup' : 'Order Accepted'}
                          </span>
                          <p className="text-[10px] font-bold text-slate-400 tabular-nums uppercase tracking-widest">#{user.currentOrderId._id.slice(-4).toUpperCase()}</p>
                        </div>
                        <p className="text-2xl font-black text-blue-600 tabular-nums tracking-tighter">₹{user.currentOrderId.totalAmount}</p>
                      </div>

                      <h4 className="font-black text-slate-900 text-xl leading-tight mb-6">{user.currentOrderId.items[0]?.product?.productName}</h4>

                      {user.currentOrderId.OrderStatus === 'accepted' && (
                        <div className="mb-6 p-4 bg-amber-50 rounded-2xl border border-amber-100 flex items-center gap-3">
                          <Clock size={16} className="text-amber-500 animate-pulse" />
                          <p className="text-[10px] font-black text-amber-700 uppercase tracking-widest">Waiting for Seller to mark as Ready</p>
                        </div>
                      )}

                      <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-3xl border border-slate-100 mb-6">
                        <div className="bg-white p-2.5 rounded-2xl text-blue-600 shadow-sm border border-slate-100"><Truck size={14} strokeWidth={2.5} /></div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Current Mission</p>
                          <p className="text-sm font-black text-slate-700 truncate">{user.currentOrderId.seller?.brandName} → {user.currentOrderId.shippingAddress?.city}</p>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <button
                          onClick={() => { setSelectedOrder(user.currentOrderId); setMobileView('map'); }}
                          className="flex-1 bg-slate-900 text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl hover:bg-blue-600 transition-all active:scale-95"
                        >
                          Show on Map
                        </button>
                        {user.currentOrderId.OrderStatus === 'accepted' && (
                          <button
                            disabled
                            className="flex-1 bg-slate-100 text-slate-400 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] cursor-not-allowed"
                          >
                            Awaiting Ready
                          </button>
                        )}
                        {user.currentOrderId.OrderStatus === 'ready_to_pickup' && (
                          <button
                            onClick={() => updateOrderStatus(user.currentOrderId._id, 'picked_up')}
                            className="flex-1 bg-amber-500 text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-amber-200 hover:bg-amber-600 transition-all"
                          >
                            Confirm Pickup
                          </button>
                        )}
                        {user.currentOrderId.OrderStatus === 'picked_up' && (
                          <button onClick={() => updateOrderStatus(user.currentOrderId._id, 'out_for_delivery')} className="flex-1 bg-indigo-600 text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-indigo-200 hover:bg-indigo-700 transition-all">Start Delivery</button>
                        )}
                        {user.currentOrderId.OrderStatus === 'out_for_delivery' && (
                          <button onClick={() => updateOrderStatus(user.currentOrderId._id, 'delivered')} className="flex-1 bg-emerald-600 text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-emerald-200 hover:bg-emerald-700 transition-all">Mark Delivered</button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {!isSharingLocation ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-10 space-y-8">
                  <div className="relative">
                    <div className="absolute inset-0 bg-blue-400/20 blur-3xl rounded-full" />
                    <div className="relative bg-white p-10 rounded-[3rem] text-blue-600 shadow-2xl border border-blue-50">
                      <Navigation size={64} className="animate-pulse" />
                    </div>
                  </div>
                  <div>
                    <h4 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Status: Offline</h4>
                    <p className="text-sm text-slate-500 leading-relaxed mt-3 max-w-[240px] mx-auto font-medium">Please activate your location to begin receiving high-priority delivery requests.</p>
                  </div>
                  <button
                    onClick={() => setIsSharingLocation(true)}
                    className="group relative bg-blue-600 text-white px-10 py-5 rounded-[2rem] font-black uppercase tracking-[0.2em] shadow-2xl shadow-blue-200 hover:bg-blue-700 transition-all hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <span className="relative z-10">Go Online Now</span>
                    <div className="absolute inset-0 bg-white/20 rounded-[2rem] scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
                  </button>
                </div>
              ) : isLoadingOrders ? (
                <div className="flex flex-col items-center py-32 gap-6">
                  <div className="relative">
                    <div className="h-20 w-20 rounded-full border-[6px] border-slate-100 border-t-blue-600 animate-spin" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="h-10 w-10 bg-blue-50 rounded-full animate-ping" />
                    </div>
                  </div>
                  <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] animate-pulse">Scanning Fit It Network</p>
                </div>
              ) : nearbyOrders.length > 0 ? (
                nearbyOrders
                  .filter(o => o._id !== user?.currentOrderId?._id)
                  .map((order) => {
                    const currentStatus = orderStatus[order._id] || order.OrderStatus;
                    const isSelected = selectedOrder?._id === order._id;
                    return (
                      <motion.div
                        key={order._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ y: -8, scale: 1.01 }}
                        transition={{ type: "spring", damping: 20 }}
                        className={`group p-7 rounded-[2.5rem] border-2 transition-all cursor-pointer relative overflow-hidden ${isSelected ? 'border-blue-500 bg-white shadow-[0_30px_60px_-15px_rgba(59,130,246,0.15)] ring-4 ring-blue-50' : 'border-white bg-white hover:border-slate-100 shadow-[0_15px_35px_-10px_rgba(0,0,0,0.05)]'}`}
                        onClick={() => { setSelectedOrder(order); if (window.innerWidth < 768) setMobileView('map'); }}
                      >
                        {/* Selection Glow */}
                        {isSelected && <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl -mr-16 -mt-16" />}

                        <div className="flex justify-between items-start mb-6 relative z-10">
                          <div className="flex flex-col gap-3">
                            <div className="flex flex-wrap gap-2">
                              <span className="bg-slate-900 text-white text-[9px] font-black px-3 py-1.5 rounded-xl uppercase tracking-widest">{order.orderType}</span>
                              <span className={`text-[9px] font-black px-3 py-1.5 rounded-xl uppercase tracking-widest shadow-sm ${currentStatus === 'pending' ? 'bg-slate-100 text-slate-500' :
                                  currentStatus === 'accepted' ? 'bg-blue-100 text-blue-700' :
                                    currentStatus === 'ready_to_pickup' ? 'bg-purple-100 text-purple-700' :
                                      currentStatus === 'picked_up' ? 'bg-amber-100 text-amber-700' :
                                        currentStatus === 'out_for_delivery' ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'
                                }`}>{currentStatus.replace(/_/g, ' ')}</span>
                            </div>
                            <p className="text-[10px] font-bold text-slate-400 tabular-nums uppercase tracking-widest">ID: #{order._id.slice(-6).toUpperCase()}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-black text-blue-600 tabular-nums tracking-tighter">₹{order.totalAmount}</p>
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Earnings</p>
                          </div>
                        </div>

                        <h4 className="font-black text-slate-900 text-xl leading-tight mb-6 group-hover:text-blue-600 transition-colors">{order.items[0]?.product?.productName}</h4>

                        <div className="space-y-5 mb-8 bg-slate-50/50 p-5 rounded-3xl border border-slate-100/50">
                          <div className="flex items-start gap-4">
                            <div className="mt-1 bg-white p-2.5 rounded-2xl text-blue-600 shadow-sm border border-slate-100"><Truck size={14} strokeWidth={2.5} /></div>
                            <div>
                              <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.15em] mb-1">Pickup From</p>
                              <p className="text-sm font-black text-slate-700 uppercase tracking-wide">{order.seller?.brandName}</p>
                              <p className="text-[10px] font-bold text-slate-500 mt-1">{order.seller?.address?.addressLine1 || 'N/A'}, {order.seller?.address?.city || 'N/A'}, {order.seller?.address?.state || 'N/A'}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 px-4">
                            <div className="w-0.5 h-4 bg-slate-200" />
                          </div>
                          <div className="flex items-start gap-4">
                            <div className="mt-1 bg-white p-2.5 rounded-2xl text-emerald-500 shadow-sm border border-slate-100"><MapPin size={14} strokeWidth={2.5} /></div>
                            <div>
                              <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.15em] mb-1">Destination</p>
                              <p className="text-sm font-black text-slate-700 uppercase tracking-wide">{order.consumer?.displayName}</p>
                              <p className="text-[10px] font-bold text-slate-500 mt-1">{order.consumer?.phoneNumber}</p>
                              <p className="text-[10px] font-bold text-slate-500 mt-1">{order.shippingAddress?.addressLine1 || 'N/A'},{order.shippingAddress?.addressLine2 || ''},{order.shippingAddress?.city || 'N/A'}, {order.shippingAddress?.state || 'N/A'}</p>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-3 relative z-10">
                          {currentStatus === 'pending' && (
                            <button 
                              onClick={(e) => { e.stopPropagation(); updateOrderStatus(order._id, 'accepted'); }} 
                              disabled={user?.currentOrderId}
                              className={`flex-1 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl transition-all hover:scale-[1.02] active:scale-95 ${
                                user?.currentOrderId 
                                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                                  : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200'
                              }`}
                            >
                              {user?.currentOrderId ? 'Already on Active Order' : 'Accept Job'}
                            </button>
                          )}
                          {currentStatus === 'accepted' && (
                            <button onClick={(e) => { e.stopPropagation(); updateOrderStatus(order._id, 'picked_up'); }} className="flex-1 bg-amber-500 text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-amber-200 hover:bg-amber-600 transition-all hover:scale-[1.02] active:scale-95">Confirm Pickup</button>
                          )}
                          {currentStatus === 'picked_up' && (
                            <button onClick={(e) => { e.stopPropagation(); updateOrderStatus(order._id, 'out_for_delivery'); }} className="flex-1 bg-indigo-600 text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-indigo-200 hover:bg-indigo-700 transition-all hover:scale-[1.02] active:scale-95">Start Delivery</button>
                          )}
                          {currentStatus === 'out_for_delivery' && (
                            <button onClick={(e) => { e.stopPropagation(); updateOrderStatus(order._id, 'delivered'); }} className="flex-1 bg-emerald-600 text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-emerald-200 hover:bg-emerald-700 transition-all hover:scale-[1.02] active:scale-95">Complete Job</button>
                          )}
                        </div>
                      </motion.div>
                    );
                  })
              ) : (
                <div className="text-center py-32 px-10">
                  <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-slate-100 inline-block mb-8">
                    <Package size={64} className="text-slate-200" strokeWidth={1} />
                  </div>
                  <h4 className="text-xl font-black text-slate-900 uppercase tracking-tight">Zone is Quiet</h4>
                  <p className="text-sm text-slate-400 mt-3 font-medium leading-relaxed">We'll alert you as soon as new shipments enter your 7km radius.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;