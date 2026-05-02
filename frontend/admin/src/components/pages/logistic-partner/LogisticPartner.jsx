import React, { useState, useEffect } from 'react'
import Sidebar from '../../sidebar/Sidebar'
import Header from '../header/Header'
import { motion } from 'framer-motion'
import { 
  Users, 
  Search, 
  Filter, 
  Download, 
  Eye, 
  Edit, 
  Trash2, 
  MapPin,
  Phone,
  Mail,
  Calendar,
  Truck,
  CheckCircle,
  XCircle,
  Clock,
  Star,
  TrendingUp,
  Activity
} from 'lucide-react'
import { socket } from '../../../socket/socket'

function LogisticPartner() {
  const [partners, setPartners] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [selectedPartner, setSelectedPartner] = useState(null)
  const [showDetails, setShowDetails] = useState(false)

  useEffect(() => {
    console.log("LogisticPartner: Component mounted, fetching partners...");
    fetchPartners()
    
    // Listen for new logistic partner registrations
    socket.on("new-logistic-partner", (data) => {
      console.log("LogisticPartner: New partner received:", data);
      setPartners(prev => [data.partner, ...prev])
    })
    
    console.log("LogisticPartner: Socket listeners set up");

    return () => {
      console.log("LogisticPartner: Cleaning up socket listeners");
      socket.off("new-logistic-partner")
    }
  }, [])

  const fetchPartners = async () => {
    try {
      setLoading(true)
      const response = await fetch('http://localhost:3000/api/v1/logistics/logistic-partners')
      const data = await response.json()
      console.log(data)
      setPartners(data.data.data || [])
    } catch (error) {
      console.error('Error fetching partners:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'IDLE': return 'bg-blue-100 text-blue-700'
      case 'DELIVERING': return 'bg-amber-100 text-amber-700'
      case 'OFFLINE': return 'bg-slate-100 text-slate-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  const getStatusIcon = (status) => {
    switch(status) {
      case 'IDLE': return <Clock size={14} />
      case 'DELIVERING': return <Truck size={14} />
      case 'OFFLINE': return <XCircle size={14} />
      default: return <Clock size={14} />
    }
  }

  const filteredPartners = partners.filter(partner => {
    const matchesSearch = partner.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         partner.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         partner.phone?.includes(searchTerm)
    const matchesFilter = filterStatus === 'all' || partner.availabilityStatus === filterStatus
    return matchesSearch && matchesFilter
  })

  const stats = {
    total: partners.length,
    idle: partners.filter(p => p.availabilityStatus === 'IDLE').length,
    delivering: partners.filter(p => p.availabilityStatus === 'DELIVERING').length,
    offline: partners.filter(p => p.availabilityStatus === 'OFFLINE').length,
  }

  return (
    <div className='flex min-h-screen bg-slate-950 font-sans selection:bg-blue-500/30 selection:text-blue-200'>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        
        <main className='flex-1 p-8 overflow-x-hidden'>
          <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-black text-white uppercase tracking-tighter">Logistic Partners</h1>
                <p className="text-slate-500 mt-2">Manage delivery partners and track their activity</p>
              </div>
              <button className="px-6 py-3 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-wider text-sm hover:bg-blue-700 transition-all">
                Export Data
              </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <motion.div whileHover={{ y: -2 }} className="bg-slate-900/50 backdrop-blur-xl p-6 rounded-2xl border border-white/5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm font-medium">Total Partners</p>
                    <p className="text-3xl font-black text-white mt-1">{stats.total}</p>
                  </div>
                  <div className="p-3 bg-blue-500/10 rounded-2xl">
                    <Users className="text-blue-400" size={24} />
                  </div>
                </div>
              </motion.div>

              <motion.div whileHover={{ y: -2 }} className="bg-slate-900/50 backdrop-blur-xl p-6 rounded-2xl border border-white/5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm font-medium">Available</p>
                    <p className="text-3xl font-black text-blue-400 mt-1">{stats.idle}</p>
                  </div>
                  <div className="p-3 bg-blue-500/10 rounded-2xl">
                    <Clock className="text-blue-400" size={24} />
                  </div>
                </div>
              </motion.div>

              <motion.div whileHover={{ y: -2 }} className="bg-slate-900/50 backdrop-blur-xl p-6 rounded-2xl border border-white/5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm font-medium">Delivering</p>
                    <p className="text-3xl font-black text-amber-400 mt-1">{stats.delivering}</p>
                  </div>
                  <div className="p-3 bg-amber-500/10 rounded-2xl">
                    <Truck className="text-amber-400" size={24} />
                  </div>
                </div>
              </motion.div>

              <motion.div whileHover={{ y: -2 }} className="bg-slate-900/50 backdrop-blur-xl p-6 rounded-2xl border border-white/5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm font-medium">Offline</p>
                    <p className="text-3xl font-black text-slate-400 mt-1">{stats.offline}</p>
                  </div>
                  <div className="p-3 bg-slate-500/10 rounded-2xl">
                    <XCircle className="text-slate-400" size={24} />
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input
                  type="text"
                  placeholder="Search partners by name, email, or phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-slate-900/50 border border-white/5 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder:text-slate-500"
                />
              </div>
              
              <div className="flex gap-2">
                {['all', 'IDLE', 'DELIVERING', 'OFFLINE'].map(status => (
                  <button
                    key={status}
                    onClick={() => setFilterStatus(status)}
                    className={`px-4 py-3 rounded-2xl font-medium text-sm transition-all ${
                      filterStatus === status
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-900/50 text-slate-400 border border-white/5 hover:bg-slate-800'
                    }`}
                  >
                    {status === 'all' ? 'All' : status.charAt(0) + status.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Partners Table */}
            <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-white/5 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-800/50 border-b border-white/5">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-black text-slate-400 uppercase tracking-wider">Partner</th>
                      <th className="px-6 py-4 text-left text-xs font-black text-slate-400 uppercase tracking-wider">Contact</th>
                      <th className="px-6 py-4 text-left text-xs font-black text-slate-400 uppercase tracking-wider">Vehicle</th>
                      <th className="px-6 py-4 text-left text-xs font-black text-slate-400 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-4 text-left text-xs font-black text-slate-400 uppercase tracking-wider">Joined</th>
                      <th className="px-6 py-4 text-left text-xs font-black text-slate-400 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {loading ? (
                      <tr>
                        <td colSpan="6" className="px-6 py-12 text-center">
                          <div className="inline-flex items-center gap-3">
                            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                            <span className="text-slate-400">Loading partners...</span>
                          </div>
                        </td>
                      </tr>
                    ) : filteredPartners.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="px-6 py-12 text-center">
                          <div className="text-slate-500">
                            <Users size={48} className="mx-auto mb-4 opacity-50" />
                            <p>No partners found</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredPartners.map((partner) => (
                        <motion.tr
                          key={partner._id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="hover:bg-slate-800/30 transition-colors"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white font-black">
                                {partner.fullName?.charAt(0) || 'P'}
                              </div>
                              <div>
                                <p className="font-black text-white">{partner.fullName || 'Unknown'}</p>
                                <p className="text-xs text-slate-500">ID: {partner._id?.slice(-6)?.toUpperCase()}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 text-sm">
                                <Mail size={14} className="text-slate-400" />
                                <span className="text-slate-300">{partner.email || 'N/A'}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm">
                                <Phone size={14} className="text-slate-400" />
                                <span className="text-slate-300">{partner.phone || 'N/A'}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="space-y-1">
                              <p className="font-medium text-white">{partner.vehicleType || 'N/A'}</p>
                              <p className="text-sm text-slate-500">{partner.vehicleNumber || 'N/A'}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-black ${getStatusColor(partner.availabilityStatus)}`}>
                              {getStatusIcon(partner.availabilityStatus)}
                              {partner.availabilityStatus || 'UNKNOWN'}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2 text-sm text-slate-300">
                              <Calendar size={14} className="text-slate-400" />
                              {partner.createdAt ? new Date(partner.createdAt).toLocaleDateString() : 'N/A'}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  setSelectedPartner(partner)
                                  setShowDetails(true)
                                }}
                                className="p-2 text-blue-400 hover:bg-blue-500/10 rounded-xl transition-colors"
                              >
                                <Eye size={16} />
                              </button>
                              <button className="p-2 text-amber-400 hover:bg-amber-500/10 rounded-xl transition-colors">
                                <Edit size={16} />
                              </button>
                              <button className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors">
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Partner Details Modal */}
      {showDetails && selectedPartner && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50"
          onClick={() => setShowDetails(false)}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-slate-900 rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-white/5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-black text-white">Partner Details</h2>
              <button
                onClick={() => setShowDetails(false)}
                className="p-2 hover:bg-slate-800 rounded-xl transition-colors text-slate-400"
              >
                <XCircle size={20} />
              </button>
            </div>

            <div className="space-y-6">
              {/* Profile Section */}
              <div className="flex items-center gap-4 p-6 bg-slate-800/50 rounded-2xl border border-white/5">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white font-black text-2xl">
                  {selectedPartner.fullName?.charAt(0) || 'P'}
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-black text-white">{selectedPartner.fullName || 'Unknown'}</h3>
                  <p className="text-slate-400">Partner since {selectedPartner.createdAt ? new Date(selectedPartner.createdAt).toLocaleDateString() : 'N/A'}</p>
                </div>
                <div className={`px-4 py-2 rounded-xl text-sm font-black ${getStatusColor(selectedPartner.availabilityStatus)}`}>
                  {selectedPartner.availabilityStatus || 'UNKNOWN'}
                </div>
              </div>

              {/* Contact Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-800/50 rounded-2xl border border-white/5">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-wider mb-2">Email</p>
                  <p className="font-medium text-white">{selectedPartner.email || 'N/A'}</p>
                </div>
                <div className="p-4 bg-slate-800/50 rounded-2xl border border-white/5">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-wider mb-2">Phone</p>
                  <p className="font-medium text-white">{selectedPartner.phone || 'N/A'}</p>
                </div>
              </div>

              {/* Vehicle Information */}
              <div className="p-4 bg-slate-800/50 rounded-2xl border border-white/5">
                <p className="text-xs font-black text-slate-400 uppercase tracking-wider mb-2">Vehicle Details</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-400">Type</p>
                    <p className="font-medium text-white">{selectedPartner.vehicleType || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-400">Number</p>
                    <p className="font-medium text-white">{selectedPartner.vehicleNumber || 'N/A'}</p>
                  </div>
                </div>
              </div>

              {/* Address */}
              {selectedPartner.address && (
                <div className="p-4 bg-slate-800/50 rounded-2xl border border-white/5">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-wider mb-2">Address</p>
                  <p className="text-sm text-white">
                    {selectedPartner.address.street}, {selectedPartner.address.city}, {selectedPartner.address.state} - {selectedPartner.address.zipCode}
                  </p>
                </div>
              )}

              {/* Service Types */}
              {selectedPartner.serviceTypes && (
                <div className="p-4 bg-slate-800/50 rounded-2xl border border-white/5">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-wider mb-2">Service Types</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedPartner.serviceTypes.map((service, index) => (
                      <span key={index} className="px-3 py-1 bg-blue-500/10 text-blue-400 rounded-xl text-xs font-black">
                        {service}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  )
}

export default LogisticPartner
