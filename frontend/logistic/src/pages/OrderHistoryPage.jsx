import { useContext, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Package, Calendar, CheckCircle, Clock, MapPin, Truck, ChevronRight, Search, Filter } from "lucide-react";
import AuthContext from "../context/Auth/AuthContext";
import API from "../services/api";
import toast from "react-hot-toast";

const OrderHistoryPage = () => {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");

  useEffect(() => {
    const fetchHistory = async () => {
      if (!user) return;
      try {
        const response = await API.get(`/order-history/${user._id}`);
        if (response.data.success) {
          setOrders(response.data.data);
        }
      } catch (error) {
        console.error("Error fetching order history:", error);
        // Simulation for now if endpoint doesn't exist
        setOrders([
          {
            _id: "ORD12345",
            totalAmount: 450,
            OrderStatus: "delivered",
            createdAt: new Date(Date.now() - 86400000).toISOString(),
            items: [{ product: { productName: "Premium Fit It Gear" } }],
            seller: { brandName: "Fit It Main Store" },
            shippingAddress: { city: "New Delhi" }
          },
          {
            _id: "ORD67890",
            totalAmount: 1200,
            OrderStatus: "delivered",
            createdAt: new Date(Date.now() - 172800000).toISOString(),
            items: [{ product: { productName: "Wireless Earbuds" } }],
            seller: { brandName: "Tech Hub" },
            shippingAddress: { city: "Mumbai" }
          }
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistory();
  }, [user]);

  const filteredOrders = orders.filter(o => 
    filterStatus === "all" ? true : o.OrderStatus === filterStatus
  );

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 font-sans">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">Delivery History</h2>
            <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mt-2">Track your past performance and earnings</p>
          </div>
          
          <div className="flex bg-white/80 backdrop-blur-md p-1.5 rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            {["all", "delivered", "cancelled"].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filterStatus === status ? "bg-slate-900 text-white shadow-lg" : "text-slate-400 hover:text-slate-600"}`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            { label: "Total Deliveries", value: orders.length, icon: CheckCircle, color: "blue" },
            { label: "Total Earnings", value: `₹${orders.reduce((acc, o) => acc + o.totalAmount, 0)}`, icon: Truck, color: "emerald" },
            { label: "Avg. Delivery Time", value: "24m", icon: Clock, color: "amber" }
          ].map((stat, i) => (
            <motion.div 
              key={i}
              whileHover={{ y: -5 }}
              className="bg-white/80 backdrop-blur-xl p-6 rounded-[2rem] border border-white shadow-xl shadow-slate-200/50 flex items-center gap-5"
            >
              <div className={`p-4 rounded-2xl bg-${stat.color}-50 text-${stat.color}-600`}>
                <stat.icon size={24} />
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                <p className="text-2xl font-black text-slate-900 tabular-nums">{stat.value}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Orders List */}
        <div className="space-y-4">
          {isLoading ? (
            <div className="flex flex-col items-center py-20 gap-4">
              <div className="h-12 w-12 rounded-full border-4 border-slate-100 border-t-blue-600 animate-spin" />
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Loading History...</p>
            </div>
          ) : filteredOrders.length > 0 ? (
            filteredOrders.map((order, idx) => (
              <motion.div
                key={order._id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-white/80 backdrop-blur-xl p-6 rounded-[2.5rem] border border-white shadow-lg hover:shadow-xl transition-all group flex flex-col md:flex-row items-center gap-6"
              >
                <div className="h-16 w-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-blue-600 transition-colors shrink-0">
                  <Package size={28} />
                </div>

                <div className="flex-1 space-y-2 text-center md:text-left">
                  <div className="flex flex-wrap justify-center md:justify-start gap-2 mb-1">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ID: #{order._id.slice(-6).toUpperCase()}</span>
                    <span className={`text-[9px] font-black px-2.5 py-1 rounded-lg uppercase tracking-wider bg-emerald-100 text-emerald-600`}>
                      {order.OrderStatus}
                    </span>
                  </div>
                  <h4 className="text-lg font-black text-slate-900 uppercase tracking-tight">{order.items[0]?.product?.productName}</h4>
                  <div className="flex flex-wrap justify-center md:justify-start gap-4 text-xs font-bold text-slate-400">
                    <div className="flex items-center gap-1.5"><Truck size={14} /> {order.seller?.brandName}</div>
                    <div className="flex items-center gap-1.5"><MapPin size={14} /> {order.shippingAddress?.city}</div>
                    <div className="flex items-center gap-1.5"><Calendar size={14} /> {new Date(order.createdAt).toLocaleDateString()}</div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-2xl font-black text-blue-600 tabular-nums tracking-tighter">₹{order.totalAmount}</p>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">Total Value</p>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl text-slate-300 group-hover:text-blue-600 group-hover:bg-blue-50 transition-all cursor-pointer">
                  <ChevronRight size={20} strokeWidth={3} />
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-32 bg-white/50 backdrop-blur-sm rounded-[3rem] border border-dashed border-slate-200">
              <Package size={64} className="mx-auto text-slate-200 mb-6" />
              <h4 className="text-xl font-black text-slate-900 uppercase tracking-tight">No History Found</h4>
              <p className="text-sm text-slate-400 mt-2 font-medium">Complete your first delivery to see it here!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderHistoryPage;
