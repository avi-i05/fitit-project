import React from 'react'
import Sidebar from '../../sidebar/Sidebar'
import Header from '../header/Header'
import { motion } from 'framer-motion'
import { 
  Settings as SettingsIcon, 
  Shield, 
  Bell, 
  Globe, 
  Database, 
  Lock, 
  User,
  ChevronRight,
  Zap,
  Save
} from 'lucide-react'

const SettingItem = ({ icon: Icon, title, desc, action }) => (
  <div className="flex items-center justify-between p-6 hover:bg-white/[0.02] transition-all group">
    <div className="flex items-center gap-5">
      <div className="p-3 bg-slate-800 rounded-2xl text-slate-500 group-hover:text-blue-500 group-hover:bg-blue-500/10 transition-all">
        <Icon size={20} strokeWidth={2.5} />
      </div>
      <div>
        <h4 className="text-sm font-black text-white uppercase tracking-wider">{title}</h4>
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">{desc}</p>
      </div>
    </div>
    <button className="p-2 text-slate-600 hover:text-white transition-colors">
      <ChevronRight size={20} strokeWidth={3} />
    </button>
  </div>
);

function Settings() {
  return (
    <div className="min-h-screen bg-slate-950 flex font-sans selection:bg-blue-500/30">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="p-8 md:p-12">
          <div className="max-w-4xl">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-4xl font-black text-white tracking-tighter uppercase">System Configuration</h1>
                  <span className="px-3 py-1 bg-blue-500/10 text-blue-500 text-[10px] font-black rounded-full border border-blue-500/20 tracking-widest uppercase">
                    Root Access
                  </span>
                </div>
                <p className="text-slate-500 font-medium text-sm uppercase tracking-[0.15em]">Core platform parameters and security protocols</p>
              </div>

              <button className="group flex items-center gap-3 bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-500/20 active:scale-95">
                <Save size={18} strokeWidth={3} />
                Sync Changes
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Navigation Sidebar for Settings */}
              <div className="space-y-2">
                {[
                  { label: "General", icon: Globe, active: true },
                  { label: "Security", icon: Lock },
                  { label: "Notifications", icon: Bell },
                  { label: "Data Nodes", icon: Database },
                  { label: "Admin Profile", icon: User }
                ].map((item, i) => (
                  <button 
                    key={i}
                    className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all font-black text-[10px] uppercase tracking-[0.2em] ${item.active ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/20' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900'}`}
                  >
                    <item.icon size={16} strokeWidth={2.5} />
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Settings Content */}
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="md:col-span-2 bg-slate-900/50 backdrop-blur-xl rounded-[3rem] border border-white/5 shadow-2xl overflow-hidden divide-y divide-white/5"
              >
                <div className="p-8 border-b border-white/5 bg-white/[0.02]">
                  <h3 className="text-xs font-black text-white uppercase tracking-[0.3em]">General Parameters</h3>
                </div>
                
                <SettingItem 
                  icon={Globe} 
                  title="Platform Domain" 
                  desc="Primary endpoint: api.fitit.logistics.v4" 
                />
                <SettingItem 
                  icon={Zap} 
                  title="Edge Caching" 
                  desc="Global CDN propagation active (24 nodes)" 
                />
                <SettingItem 
                  icon={Shield} 
                  title="Auth Protocols" 
                  desc="JWT Multi-layer encryption enabled" 
                />
                <SettingItem 
                  icon={Database} 
                  title="Database Sync" 
                  desc="Real-time replication to secondary clusters" 
                />
                
                <div className="p-10 bg-blue-600/5 flex items-center gap-6">
                  <div className="p-4 bg-blue-600 rounded-[1.5rem] text-white shadow-xl shadow-blue-500/20">
                    <Shield size={32} strokeWidth={2.5} />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-white uppercase tracking-widest">Security Audit</h4>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1 leading-relaxed max-w-xs">Your session is protected by high-level encryption protocols. Last audit: 12m ago.</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default Settings;