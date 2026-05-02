import React, { useMemo } from 'react'
import Sidebar from '../../sidebar/Sidebar'
import Header from '../header/Header'
import { useLoaderData, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  ShoppingBag, 
  DollarSign, 
  Clock, 
  ShieldCheck, 
  ChevronLeft,
  Activity,
  Box,
  Ban
} from 'lucide-react'

function ConsumerPage() {
  const data = useLoaderData()

  // Memoized consumer
  const consumer = useMemo(() => {
    return data?.data || {}
  }, [data])

  const {
    displayName,
    email,
    phoneNumber,
    gender,
    createdAt,
    _id
  } = consumer

  return (
    <div className="min-h-screen bg-slate-950 flex font-sans selection:bg-blue-500/30">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="p-8 md:p-12">
          {/* Back Button */}
          <Link 
            to="/consumer" 
            className="inline-flex items-center gap-2 text-slate-500 hover:text-white transition-colors mb-8 text-[10px] font-black uppercase tracking-[0.2em]"
          >
            <ChevronLeft size={14} strokeWidth={3} />
            Return to Registry
          </Link>

          {/* Profile Header */}
          <div className="bg-slate-900/50 backdrop-blur-xl p-8 rounded-[3rem] border border-white/5 shadow-2xl flex flex-col md:flex-row items-center gap-8 relative overflow-hidden mb-8">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-3xl -mr-32 -mt-32" />
            
            <div className="relative group">
              <div className="h-32 w-32 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-[2.5rem] flex items-center justify-center text-white text-4xl font-black shadow-xl shadow-blue-500/20 border border-white/10 group-hover:scale-105 transition-transform duration-500">
                {displayName?.[0] || 'C'}
              </div>
              <div className="absolute -bottom-2 -right-2 bg-emerald-500 p-2.5 rounded-xl border-4 border-slate-900 text-white shadow-lg">
                <ShieldCheck size={16} strokeWidth={3} />
              </div>
            </div>

            <div className="flex-1 text-center md:text-left">
              <h2 className="text-4xl font-black text-white tracking-tighter uppercase">{displayName}</h2>
              <p className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] mt-2 flex items-center justify-center md:justify-start gap-2">
                Consumer Node ID: <span className="text-blue-500">#{_id?.slice(-8).toUpperCase()}</span>
              </p>
              <div className="flex flex-wrap justify-center md:justify-start gap-3 mt-6">
                <span className="px-4 py-1.5 bg-blue-500/10 text-blue-500 text-[10px] font-black rounded-full border border-blue-500/20 uppercase tracking-widest">
                  {gender || 'Standard User'}
                </span>
                <span className="px-4 py-1.5 bg-emerald-500/10 text-emerald-500 text-[10px] font-black rounded-full border border-emerald-100/10 uppercase tracking-widest flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Authorized Session
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <button className="px-8 py-4 bg-rose-500/10 text-rose-500 border border-rose-500/20 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all hover:bg-rose-500 hover:text-white active:scale-95 flex items-center gap-2">
                <Ban size={16} strokeWidth={2.5} />
                Restrict Access
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Detailed Info */}
            <div className="lg:col-span-2 space-y-8">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-900/50 backdrop-blur-xl p-8 rounded-[3rem] border border-white/5 shadow-xl"
              >
                <h3 className="text-xs font-black text-white uppercase tracking-[0.3em] border-b border-white/5 pb-6 mb-8 flex items-center gap-3">
                  <Activity size={16} className="text-blue-500" /> 
                  Node Metadata
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="space-y-6">
                    <div>
                      <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2">Legal Identity</p>
                      <div className="flex items-center gap-3 text-slate-200">
                        <User size={18} className="text-slate-500" />
                        <span className="font-bold">{displayName}</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2">Primary Email</p>
                      <div className="flex items-center gap-3 text-slate-200">
                        <Mail size={18} className="text-slate-500" />
                        <span className="font-bold">{email}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2">Contact Link</p>
                      <div className="flex items-center gap-3 text-slate-200">
                        <Phone size={18} className="text-slate-500" />
                        <span className="font-bold">{phoneNumber || 'Unlinked'}</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2">Registry Date</p>
                      <div className="flex items-center gap-3 text-slate-200">
                        <Calendar size={18} className="text-slate-500" />
                        <span className="font-bold tabular-nums">{createdAt ? new Date(createdAt).toLocaleDateString() : '—'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-slate-900/50 backdrop-blur-xl p-8 rounded-[3rem] border border-white/5 shadow-xl"
              >
                <h3 className="text-xs font-black text-white uppercase tracking-[0.3em] border-b border-white/5 pb-6 mb-8 flex items-center gap-3">
                  <ShoppingBag size={16} className="text-blue-500" /> 
                  Transaction Log
                </h3>
                
                <div className="text-center py-20">
                  <div className="bg-slate-800 p-6 rounded-full inline-block mb-6">
                    <Box size={48} className="text-slate-600" />
                  </div>
                  <p className="text-sm font-black text-slate-500 uppercase tracking-widest">No transaction records detected for this node</p>
                </div>
              </motion.div>
            </div>

            {/* Side Analytics */}
            <div className="space-y-8">
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-slate-900/50 backdrop-blur-xl p-8 rounded-[3rem] border border-white/5 shadow-xl"
              >
                <h3 className="text-xs font-black text-white uppercase tracking-[0.3em] mb-8">Performance Metrics</h3>
                
                <div className="space-y-6">
                  <div className="bg-slate-800/50 p-6 rounded-[2rem] border border-white/5 flex items-center justify-between group hover:bg-blue-500/10 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-blue-500/10 text-blue-500 rounded-xl group-hover:bg-blue-500 group-hover:text-white transition-all">
                        <ShoppingBag size={20} strokeWidth={2.5} />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Total Orders</p>
                        <p className="text-2xl font-black text-white tabular-nums">0</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-800/50 p-6 rounded-[2rem] border border-white/5 flex items-center justify-between group hover:bg-emerald-500/10 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl group-hover:bg-emerald-500 group-hover:text-white transition-all">
                        <DollarSign size={20} strokeWidth={2.5} />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Gross Value</p>
                        <p className="text-2xl font-black text-white tabular-nums">₹0</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-800/50 p-6 rounded-[2rem] border border-white/5 flex items-center justify-between group hover:bg-amber-500/10 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-amber-500/10 text-amber-500 rounded-xl group-hover:bg-amber-500 group-hover:text-white transition-all">
                        <Clock size={20} strokeWidth={2.5} />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Last Activity</p>
                        <p className="text-sm font-black text-white uppercase tracking-tight">Never Active</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-[3rem] text-white relative overflow-hidden shadow-2xl shadow-blue-500/20"
              >
                <div className="absolute top-0 right-0 p-6 opacity-10">
                  <ShieldCheck size={120} />
                </div>
                <div className="relative z-10">
                  <h4 className="text-xl font-black uppercase tracking-tight mb-2">Audit Status</h4>
                  <p className="text-xs font-bold text-blue-100 uppercase tracking-widest mb-6 opacity-80">Security Cleared v4.2</p>
                  <p className="text-sm font-medium leading-relaxed opacity-90 mb-8">This node has passed all platform compliance checks and is currently active in the ecosystem.</p>
                  <button className="w-full py-4 bg-white text-blue-600 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:scale-[1.02] active:scale-95 transition-all">
                    Download Full Profile
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default ConsumerPage;
