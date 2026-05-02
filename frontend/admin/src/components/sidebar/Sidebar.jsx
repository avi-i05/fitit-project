import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  LayoutDashboard, 
  Users, 
  Layers, 
  Store, 
  Package, 
  ShoppingCart, 
  Settings, 
  ChevronRight, 
  ChevronDown,
  Zap,
  Star,
  Box,
  Menu,
  X,
  Truck
} from "lucide-react";

const orderStatus = ["pending", "accepted", "ready_to_pickup", "picked_up", "shipped", "delivered", "cancelled"];

function NavItem({ to, icon: Icon, label, onClick, badge, subItems }) {
  const location = useLocation();
  const isActive = location.pathname === to || (to !== '/' && location.pathname.startsWith(to));
  const [isOpen, setIsOpen] = useState(false);

  if (subItems) {
    return (
      <div className="space-y-1">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`w-full flex items-center justify-between p-3.5 rounded-2xl transition-all duration-300 group ${isOpen ? 'bg-slate-800/50 text-white' : 'text-slate-400 hover:bg-slate-800/30 hover:text-slate-200'}`}
        >
          <div className="flex items-center gap-3.5">
            <div className={`p-2 rounded-xl transition-all duration-300 ${isOpen ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'bg-slate-800 text-slate-500 group-hover:text-slate-300'}`}>
              <Icon size={18} strokeWidth={2.5} />
            </div>
            <span className="font-black text-[11px] uppercase tracking-[0.15em]">{label}</span>
          </div>
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.3 }}
          >
            <ChevronDown size={14} className="opacity-50" />
          </motion.div>
        </button>
        
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden pl-4 space-y-1"
            >
              {subItems.map((item, idx) => (
                <Link
                  key={idx}
                  to={item.to}
                  onClick={onClick}
                  className={`flex items-center gap-3 p-3 rounded-xl transition-all text-[10px] font-black uppercase tracking-widest ${location.pathname + location.search === item.to ? 'text-blue-500 bg-blue-500/5' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/20'}`}
                >
                  <div className={`w-1.5 h-1.5 rounded-full ${location.pathname + location.search === item.to ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]' : 'bg-slate-700'}`} />
                  {item.label}
                </Link>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <Link
      to={to}
      onClick={onClick}
      className={`flex items-center justify-between p-3.5 rounded-2xl transition-all duration-300 group ${isActive ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/20 scale-[1.02]' : 'text-slate-400 hover:bg-slate-800/30 hover:text-slate-200'}`}
    >
      <div className="flex items-center gap-3.5">
        <div className={`p-2 rounded-xl transition-all duration-300 ${isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-500 group-hover:text-slate-300'}`}>
          <Icon size={18} strokeWidth={2.5} />
        </div>
        <span className="font-black text-[11px] uppercase tracking-[0.15em]">{label}</span>
      </div>
      {badge && (
        <span className="px-2 py-0.5 rounded-lg bg-blue-500/20 text-blue-400 text-[8px] font-black">
          {badge}
        </span>
      )}
    </Link>
  );
}

function NavLinks({ onClick }) {
  return (
    <nav className="space-y-3 p-4">
      <div className="mb-8 px-4">
        <div className="flex items-center gap-3 mb-1">
          <div className="bg-blue-600 p-1.5 rounded-lg text-white">
            <Zap size={18} fill="currentColor" />
          </div>
          <span className="text-lg font-black text-white tracking-tighter uppercase">
            Fit It<span className="text-blue-500">.</span> Admin
          </span>
        </div>
        <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.3em]">Control Center v4.2</p>
      </div>

      <div className="space-y-1">
        <p className="px-4 text-[9px] font-black text-slate-700 uppercase tracking-[0.2em] mb-3">Main Navigation</p>
        <NavItem to="/" icon={LayoutDashboard} label="Dashboard" onClick={onClick} />
        <NavItem to="/consumer" icon={Users} label="Consumers" onClick={onClick} />
        <NavItem to="/categories" icon={Layers} label="Categories" onClick={onClick} />
        <NavItem to="/seller" icon={Store} label="Sellers" onClick={onClick} />
        <NavItem to="/product" icon={Package} label="Products" onClick={onClick} />
      </div>

      <div className="pt-6 space-y-1">
        <p className="px-4 text-[9px] font-black text-slate-700 uppercase tracking-[0.2em] mb-3">Logistics & Sales</p>
        <NavItem 
          to="/order" 
          icon={ShoppingCart} 
          label="Orders" 
          onClick={onClick}
          subItems={[
            { to: "/order", label: "All Orders" },
            { to: "/order?type=express", label: "Express" },
            { to: "/order?type=featured", label: "Featured" },
            { to: "/order?type=standard", label: "Standard" }
          ]} 
        />
        <NavItem to="/logistic-partners" icon={Truck} label="Logistics" onClick={onClick} />

        <NavItem to="/settings" icon={Settings} label="Settings" onClick={onClick} />
      </div>

      <div className="pt-10 px-4">
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-5 rounded-3xl border border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform duration-500">
            <Star size={40} fill="currentColor" />
          </div>
          <p className="text-[10px] font-black text-white uppercase tracking-widest mb-1">Pro Support</p>
          <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider leading-relaxed">Dedicated account manager active</p>
          <button className="mt-4 w-full py-2.5 bg-blue-600 text-white text-[9px] font-black uppercase tracking-widest rounded-xl hover:bg-blue-700 transition-colors">
            Get Help
          </button>
        </div>
      </div>
    </nav>
  );
}

function Sidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* MOBILE HEADER */}
      <div className="md:hidden flex items-center justify-between bg-slate-950 p-5 border-b border-white/5 sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-1.5 rounded-lg text-white">
            <Zap size={16} fill="currentColor" />
          </div>
          <span className="text-sm font-black text-white tracking-tighter uppercase">Fit It Admin</span>
        </div>
        <button 
          onClick={() => setOpen(true)} 
          className="p-2 bg-slate-900 rounded-xl text-slate-400 active:scale-90 transition-all"
        >
          <Menu size={20} />
        </button>
      </div>

      {/* OVERLAY */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[2500] md:hidden"
          />
        )}
      </AnimatePresence>

      {/* SIDEBAR CONTAINER */}
      <motion.aside
        initial={false}
        animate={{ x: open ? 0 : (window.innerWidth < 768 ? -300 : 0) }}
        className={`fixed top-0 left-0 h-full w-72 bg-slate-950 border-r border-white/5 z-[3000] md:z-10 flex flex-col transition-all duration-300 md:translate-x-0`}
      >
        <div className="flex-1 overflow-y-auto custom-scrollbar pt-4">
          <NavLinks onClick={() => setOpen(false)} />
        </div>
        
        <div className="p-6 border-t border-white/5 bg-slate-900/30">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-500/10">
              <span className="font-black">A</span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-black text-white uppercase tracking-tight truncate">System Admin</span>
              <span className="text-[9px] text-emerald-500 font-black uppercase tracking-widest">Master Access</span>
            </div>
          </div>
        </div>
      </motion.aside>

      {/* DESKTOP SPACER */}
      <div className="hidden md:block w-72 shrink-0 h-screen" />
    </>
  );
}

export default Sidebar;
