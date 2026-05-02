import { useContext, useState } from 'react'
import AuthContext from '../../../context/auth/AuthContext'
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Bell, 
  LogOut, 
  User, 
  Settings, 
  ChevronDown,
  ShieldCheck,
  Globe,
  Moon
} from 'lucide-react';

function Header() {
  const { isAuthenticated, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const handleLogout = async () => {
    await fetch(`${import.meta.env.VITE_API_URL}/api/v1/admin/logout`, {
      method: "POST",
      credentials: "include",
    });
    logout();
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-30 w-full h-20 bg-slate-950/80 backdrop-blur-xl border-b border-white/5 px-8 flex items-center justify-between">
      {/* Search Bar */}
      <div className="hidden md:flex items-center flex-1 max-w-md relative group">
        <div className="absolute left-4 text-slate-500 group-focus-within:text-blue-500 transition-colors">
          <Search size={18} strokeWidth={2.5} />
        </div>
        <input 
          type="text" 
          placeholder="Search global records..." 
          className="w-full bg-slate-900/50 border border-white/5 rounded-2xl py-2.5 pl-12 pr-6 text-sm text-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all placeholder:text-slate-600 font-bold"
        />
      </div>

      {/* Actions */}
      <div className="flex items-center gap-6">
        <div className="hidden lg:flex items-center gap-4 px-4 py-2 bg-slate-900/50 rounded-xl border border-white/5">
          <div className="flex items-center gap-2 text-[10px] font-black text-emerald-500 uppercase tracking-widest">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            System Live
          </div>
          <div className="h-4 w-px bg-white/10" />
          <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <Globe size={12} />
            Global v4.2
          </div>
        </div>

        <button className="relative p-2.5 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all">
          <Bell size={20} strokeWidth={2.5} />
          <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-blue-500 rounded-full border-2 border-slate-950" />
        </button>

        <div className="h-8 w-px bg-white/5" />

        {/* Profile Dropdown */}
        <div className="relative">
          <button 
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center gap-3 p-1.5 pl-3 bg-slate-900/50 hover:bg-slate-900 rounded-2xl border border-white/5 transition-all group"
          >
            <div className="flex flex-col items-end hidden sm:flex">
              <span className="text-[11px] font-black text-white uppercase tracking-tight">Admin</span>
              <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Superuser</span>
            </div>
            <div className="h-10 w-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-500/10 group-hover:scale-105 transition-transform">
              <User size={20} strokeWidth={2.5} />
            </div>
            <ChevronDown size={14} className={`text-slate-500 transition-transform duration-300 ${isProfileOpen ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {isProfileOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute top-full right-0 mt-4 w-64 bg-slate-900 border border-white/10 rounded-3xl shadow-2xl shadow-black/50 p-3 z-50 overflow-hidden"
              >
                <div className="p-4 border-b border-white/5 mb-2">
                  <p className="text-xs font-black text-white uppercase tracking-widest">Administrator</p>
                  <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">master@fitit.com</p>
                </div>
                
                <div className="space-y-1">
                  <button className="w-full flex items-center gap-3 p-3 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all text-xs font-black uppercase tracking-widest">
                    <User size={16} />
                    Profile Info
                  </button>
                  <button className="w-full flex items-center gap-3 p-3 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all text-xs font-black uppercase tracking-widest">
                    <Settings size={16} />
                    Security
                  </button>
                </div>

                <div className="h-px bg-white/5 my-2" />

                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 p-3 text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all text-xs font-black uppercase tracking-widest"
                >
                  <LogOut size={16} />
                  Terminate Session
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}

export default Header;
