import React, { useEffect, useContext } from 'react'
import Sidebar from '../../sidebar/Sidebar'
import { motion } from 'framer-motion'
import { 
  Users, 
  ShoppingCart, 
  Package, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight,
  Activity,
  DollarSign,
  Truck
} from 'lucide-react'
import Header from '../header/Header';
import { socket, connectSocket, disconnectSocket } from '../../../socket/socket';
import AuthContext from '../../../context/auth/AuthContext';
import ToastContext from '../../../context/ToastContext';

const StatCard = ({ title, value, icon: Icon, trend, trendValue, color }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="bg-slate-900/50 backdrop-blur-xl p-6 rounded-[2.5rem] border border-white/5 shadow-xl shadow-black/20"
  >
    <div className="flex justify-between items-start mb-6">
      <div className={`p-3.5 rounded-2xl bg-${color}-500/10 text-${color}-500 shadow-lg shadow-${color}-500/5`}>
        <Icon size={24} strokeWidth={2.5} />
      </div>
      <div className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${trend === 'up' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
        {trend === 'up' ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
        {trendValue}
      </div>
    </div>
    <div>
      <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">{title}</p>
      <h3 className="text-3xl font-black text-white tabular-nums tracking-tighter">{value}</h3>
    </div>
  </motion.div>
);

function Dashboard() {
  const { user } = useContext(AuthContext);
  const { showToast } = useContext(ToastContext);

  useEffect(() => {
    if (user?._id) {
      console.log("Dashboard: User authenticated, connecting socket...");
      console.log("Dashboard: User ID:", user._id);
      
      // Connect to socket when admin is authenticated
      connectSocket(user._id);

      // Wait for socket to connect before setting up listeners
      const setupListeners = () => {
        console.log("Dashboard: Setting up socket listeners...");
        
        // Listen for new seller registrations
        socket.on("new-seller", (data) => {
          console.log("Dashboard: New seller registered:", data);
          showToast({
            message: `🏪 New Seller Registered: ${data.seller.brandName || data.seller.fullName}`,
            type: "success",
            duration: 5000,
          });
        });

        // Listen for new logistic partner registrations
        socket.on("new-logistic-partner", (data) => {
          console.log("Dashboard: New logistic partner registered:", data);
          showToast({
            message: `🚚 New Delivery Partner Joined: ${data.partner.fullName}`,
            type: "info",
            duration: 5000,
          });
        });

        // Listen for new orders
        socket.on("new-order", (data) => {
          console.log("Dashboard: New order created:", data);
          showToast({
            message: `📦 New Order Placed: Order #${data._id?.slice(-6)?.toUpperCase()}`,
            type: "warning",
            duration: 4000,
          });
        });

        console.log("Dashboard: Socket listeners set up successfully");
      };

      // Set up listeners immediately if connected, or wait for connect event
      if (socket.connected) {
        console.log("Dashboard: Socket already connected, setting up listeners immediately");
        setupListeners();
      } else {
        console.log("Dashboard: Socket not connected, waiting for connect event");
        socket.once('connect', () => {
          console.log("Dashboard: Socket connected, setting up listeners");
          setupListeners();
        });
      }

      // Cleanup on unmount
      return () => {
        console.log("Dashboard: Cleaning up socket listeners");
        socket.off("new-seller");
        socket.off("new-logistic-partner");
        socket.off("new-order");
        socket.off('connect');
        disconnectSocket();
      };
    } else {
      console.log("Dashboard: User not authenticated, skipping socket connection");
    }
  }, [user?._id, showToast]);

  return (
    <div className='flex min-h-screen bg-slate-950 font-sans selection:bg-blue-500/30 selection:text-blue-200'>
     <Sidebar/>
           <div className="flex-1 flex flex-col min-w-0">
             <Header />
      
      <main className='flex-1 p-8 overflow-x-hidden'>

        {/* Dashboard Header */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-2">
            <h1 className='text-4xl font-black text-white tracking-tighter uppercase'>System Overview</h1>
            <span className="px-3 py-1 bg-blue-500/10 text-blue-500 text-[10px] font-black rounded-full border border-blue-500/20 tracking-widest uppercase">Live Metrics</span>
          </div>
          <p className="text-slate-500 font-medium text-sm uppercase tracking-[0.15em]">Real-time monitoring of Fit It ecosystem performance</p>
        </div>

        {/* Stats Grid */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12'>
          <StatCard 
            title="Active Consumers" 
            value="12,842" 
            icon={Users} 
            trend="up" 
            trendValue="+12%" 
            color="blue"
          />
          <StatCard 
            title="Daily Revenue" 
            value="₹84,250" 
            icon={DollarSign} 
            trend="up" 
            trendValue="+8.4%" 
            color="emerald"
          />
          <StatCard 
            title="Total Shipments" 
            value="3,420" 
            icon={Truck} 
            trend="down" 
            trendValue="-2.1%" 
            color="amber"
          />
          <StatCard 
            title="Platform Activity" 
            value="98.2%" 
            icon={Activity} 
            trend="up" 
            trendValue="+0.5%" 
            color="indigo"
          />
        </div>

        {/* Content Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Chart Area (Placeholder) */}
          <div className="lg:col-span-2 bg-slate-900/50 backdrop-blur-xl p-8 rounded-[3rem] border border-white/5 min-h-[400px] relative overflow-hidden flex flex-col justify-center items-center text-center">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-20" />
            <div className="bg-slate-800 p-6 rounded-full mb-6">
              <TrendingUp size={48} className="text-blue-500" />
            </div>
            <h4 className="text-xl font-black text-white uppercase tracking-tight mb-2">Revenue Analytics</h4>
            <p className="text-slate-500 max-w-xs mx-auto text-sm font-medium">Visualization engine initializing. Global sales data being synchronized from nodes.</p>
          </div>

          {/* Side Panel: Recent Alerts */}
          <div className="bg-slate-900/50 backdrop-blur-xl p-8 rounded-[3rem] border border-white/5 flex flex-col">
            <h4 className="text-xs font-black text-white uppercase tracking-[0.2em] mb-8 flex items-center justify-between">
              System Alerts
              <span className="w-2 h-2 bg-rose-500 rounded-full animate-ping" />
            </h4>
            
            <div className="space-y-6 flex-1">
              {[
                { label: "New Seller Application", time: "2m ago", desc: "Premium Sports Ltd pending review", type: "info" },
                { label: "High Traffic Load", time: "15m ago", desc: "API Gateway handling 12k req/s", type: "warning" },
                { label: "Security Event", time: "1h ago", desc: "Multiple failed login attempts detected", type: "danger" }
              ].map((alert, i) => (
                <div key={i} className="group cursor-pointer">
                  <div className="flex justify-between items-start mb-1">
                    <p className="text-[11px] font-black text-slate-300 uppercase tracking-wide group-hover:text-blue-400 transition-colors">{alert.label}</p>
                    <span className="text-[9px] font-bold text-slate-600 uppercase">{alert.time}</span>
                  </div>
                  <p className="text-[10px] text-slate-500 font-medium leading-relaxed">{alert.desc}</p>
                </div>
              ))}
            </div>

            <button className="mt-8 w-full py-4 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all border border-white/5">
              View All Logs
            </button>
          </div>
        </div>
      </main>
      </div>
    </div>
  )
}

export default Dashboard;