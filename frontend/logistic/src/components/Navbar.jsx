import { Link, useNavigate } from "react-router-dom";
import { useContext, useState } from "react";
import AuthContext from "../context/Auth/AuthContext";
import { Truck, LogOut, User as UserIcon, LayoutDashboard, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const Navbar = () => {
  const { user, isAuthenticated, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
    setIsMobileMenuOpen(false);
  };

  return (
    <nav className="bg-white/70 backdrop-blur-2xl border-b border-slate-200/50 sticky top-0 z-[2000] font-sans">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="flex justify-between h-20 items-center">
          <Link to="/" className="flex items-center gap-3 text-2xl font-black text-slate-900 hover:scale-105 transition-all group">
            <div className="bg-blue-600 p-2 rounded-xl text-white shadow-lg shadow-blue-200 group-hover:rotate-6 transition-transform">
              <Truck size={24} strokeWidth={2.5} />
            </div>
            <span className="tracking-tighter uppercase">Fit It<span className="text-blue-600">.</span></span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8">
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 hover:text-blue-600 transition flex items-center gap-2.5">
                  <LayoutDashboard size={16} strokeWidth={2.5} />
                  <span>Console</span>
                </Link>
                <Link to="/history" className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 hover:text-blue-600 transition flex items-center gap-2.5">
                  <Truck size={16} strokeWidth={2.5} />
                  <span>History</span>
                </Link>
                <div className="h-6 w-px bg-slate-200" />
                <Link to="/profile" className="flex items-center gap-4 bg-slate-50/80 p-1.5 pr-5 rounded-2xl border border-slate-100 group hover:bg-white transition-all">
                  {user?.partnerImage ? (
                    <img 
                      src={user.partnerImage} 
                      alt="Profile" 
                      className="h-10 w-10 object-cover rounded-xl shadow-md shadow-blue-100 group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <div className="h-10 w-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-blue-100 group-hover:scale-105 transition-transform">
                      <UserIcon size={20} />
                    </div>
                  )}
                  <div className="flex flex-col">
                    <span className="text-sm font-black text-slate-900 leading-none">{user?.fullName.split(' ')[0]}</span>
                    <span className="text-[9px] text-emerald-600 font-black uppercase tracking-widest mt-1">{user?.availabilityStatus}</span>
                  </div>
                </Link>
                <button 
                  onClick={handleLogout}
                  className="p-3 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all active:scale-90"
                  title="Logout"
                >
                  <LogOut size={20} strokeWidth={2.5} />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 hover:text-slate-900 transition">
                  Sign In
                </Link>
                <Link to="/register" className="bg-slate-900 text-white px-8 py-3.5 rounded-2xl text-xs font-black uppercase tracking-[0.2em] hover:bg-blue-600 transition shadow-2xl shadow-slate-200 hover:shadow-blue-200 active:scale-95">
                  Join Network
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-3 text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-all active:scale-90 border border-slate-200"
            >
              {isMobileMenuOpen ? <X size={24} strokeWidth={2.5} /> : <Menu size={24} strokeWidth={2.5} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden bg-white/95 backdrop-blur-2xl border-b border-slate-200 overflow-hidden shadow-2xl"
          >
            <div className="px-6 pt-4 pb-10 space-y-6">
              {isAuthenticated ? (
                <>
                  <div className="flex items-center gap-4 p-5 bg-slate-50 rounded-3xl border border-slate-100">
                    {user?.partnerImage ? (
                      <img 
                        src={user.partnerImage} 
                        alt="Profile" 
                        className="h-14 w-14 object-cover rounded-2xl shadow-xl shadow-blue-100"
                      />
                    ) : (
                      <div className="h-14 w-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-100">
                        <UserIcon size={28} />
                      </div>
                    )}
                    <div>
                      <p className="font-black text-slate-900 text-lg leading-tight">{user?.fullName}</p>
                      <p className="text-[10px] text-emerald-600 font-black uppercase tracking-widest mt-1">{user?.availabilityStatus}</p>
                    </div>
                  </div>
                  <Link 
                    to="/dashboard" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-4 p-5 text-slate-700 font-black uppercase tracking-widest text-xs hover:bg-blue-50 hover:text-blue-600 rounded-3xl transition-all border border-transparent hover:border-blue-100"
                  >
                    <LayoutDashboard size={20} strokeWidth={2.5} />
                    <span>Console Dashboard</span>
                  </Link>
                  <button 
                    onClick={handleLogout}
                    className="w-full flex items-center gap-4 p-5 text-rose-600 font-black uppercase tracking-widest text-xs hover:bg-rose-50 rounded-3xl transition-all border border-transparent hover:border-rose-100"
                  >
                    <LogOut size={20} strokeWidth={2.5} />
                    <span>Terminate Session</span>
                  </button>
                </>
              ) : (
                <>
                  <Link 
                    to="/login" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block p-5 text-slate-900 font-black uppercase tracking-widest text-xs hover:bg-slate-50 rounded-3xl transition-all border border-slate-100"
                  >
                    Sign In
                  </Link>
                  <Link 
                    to="/register" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block p-6 text-center bg-blue-600 text-white font-black uppercase tracking-[0.25em] text-xs rounded-3xl shadow-2xl shadow-blue-200 active:scale-[0.98] transition-all"
                  >
                    Apply for Partnership
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;