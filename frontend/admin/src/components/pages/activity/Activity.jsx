import React, { useState, useEffect } from 'react'
import Sidebar from '../../sidebar/Sidebar'
import Header from '../header/Header'
import { motion } from 'framer-motion'
import { 
  Activity as ActivityIcon,
  Users, 
  Store, 
  ShoppingCart, 
  Truck, 
  Calendar,
  Clock,
  TrendingUp,
  TrendingDown,
  Filter,
  Search,
  Download,
  AlertCircle,
  CheckCircle,
  XCircle,
  Package,
  MapPin,
  Phone,
  Mail
} from 'lucide-react'
import { socket } from '../../../socket/socket'

function Activity() {
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterTime, setFilterTime] = useState('today')

  useEffect(() => {
    fetchActivities()
    
    // Listen for real-time activities
    socket.on("new-seller", (data) => {
      addActivity({
        type: 'seller',
        action: 'registered',
        user: data.seller,
        timestamp: new Date(),
        message: `New seller ${data.seller.brandName || data.seller.fullName} registered`
      })
    })

    socket.on("new-logistic-partner", (data) => {
      addActivity({
        type: 'partner',
        action: 'registered',
        user: data.partner,
        timestamp: new Date(),
        message: `New delivery partner ${data.partner.fullName} joined`
      })
    })

    socket.on("new-order", (data) => {
      addActivity({
        type: 'order',
        action: 'created',
        user: data.consumer,
        order: data,
        timestamp: new Date(),
        message: `New order #${data._id?.slice(-6)?.toUpperCase()} placed`
      })
    })

    return () => {
      socket.off("new-seller")
      socket.off("new-logistic-partner")
      socket.off("new-order")
    }
  }, [])

  const fetchActivities = async () => {
    try {
      setLoading(true)
      // Mock data for now - replace with actual API call
      const mockActivities = [
        {
          id: 1,
          type: 'seller',
          action: 'registered',
          user: { fullName: 'John Doe', brandName: 'Fashion Store' },
          timestamp: new Date(Date.now() - 1000 * 60 * 5),
          message: 'New seller Fashion Store registered'
        },
        {
          id: 2,
          type: 'partner',
          action: 'registered',
          user: { fullName: 'Mike Johnson' },
          timestamp: new Date(Date.now() - 1000 * 60 * 15),
          message: 'New delivery partner Mike Johnson joined'
        },
        {
          id: 3,
          type: 'order',
          action: 'created',
          user: { fullName: 'Sarah Wilson' },
          order: { _id: '123456789012345678901234', totalAmount: 2999 },
          timestamp: new Date(Date.now() - 1000 * 60 * 30),
          message: 'New order #901234 placed'
        },
        {
          id: 4,
          type: 'order',
          action: 'delivered',
          user: { fullName: 'Alex Brown' },
          order: { _id: '098765432109876543210987', totalAmount: 1599 },
          timestamp: new Date(Date.now() - 1000 * 60 * 45),
          message: 'Order #543210 delivered successfully'
        },
        {
          id: 5,
          type: 'partner',
          action: 'status_change',
          user: { fullName: 'Tom Wilson' },
          timestamp: new Date(Date.now() - 1000 * 60 * 60),
          message: 'Partner status changed to DELIVERING'
        }
      ]
      setActivities(mockActivities)
    } catch (error) {
      console.error('Error fetching activities:', error)
    } finally {
      setLoading(false)
    }
  }

  const addActivity = (newActivity) => {
    setActivities(prev => [newActivity, ...prev].slice(0, 100)) // Keep last 100 activities
  }

  const getActivityIcon = (type, action) => {
    switch(type) {
      case 'seller':
        return <Store size={16} />
      case 'partner':
        return <Truck size={16} />
      case 'order':
        return <ShoppingCart size={16} />
      case 'consumer':
        return <Users size={16} />
      default:
        return <ActivityIcon size={16} />
    }
  }

  const getActivityColor = (type, action) => {
    switch(type) {
      case 'seller':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
      case 'partner':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20'
      case 'order':
        return action === 'created' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-green-500/10 text-green-400 border-green-500/20'
      case 'consumer':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20'
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/20'
    }
  }

  const formatTime = (timestamp) => {
    const now = new Date()
    const diff = now - timestamp
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    return `${days}d ago`
  }

  const filteredActivities = activities.filter(activity => {
    const matchesSearch = activity.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         activity.user?.fullName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filterType === 'all' || activity.type === filterType
    
    // Time filter
    const now = new Date()
    const activityDate = new Date(activity.timestamp)
    let matchesTime = true
    
    switch(filterTime) {
      case 'today':
        matchesTime = activityDate.toDateString() === now.toDateString()
        break
      case 'week':
        const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000)
        matchesTime = activityDate >= weekAgo
        break
      case 'month':
        const monthAgo = new Date(now - 30 * 24 * 60 * 60 * 1000)
        matchesTime = activityDate >= monthAgo
        break
    }
    
    return matchesSearch && matchesType && matchesTime
  })

  const stats = {
    total: activities.length,
    sellers: activities.filter(a => a.type === 'seller').length,
    partners: activities.filter(a => a.type === 'partner').length,
    orders: activities.filter(a => a.type === 'order').length,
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
                <h1 className="text-3xl font-black text-white uppercase tracking-tighter">Activity Monitor</h1>
                <p className="text-slate-500 mt-2">Real-time platform activity and events</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-2 bg-slate-900/50 border border-white/5 rounded-2xl">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-slate-300">Live</span>
                </div>
                <button className="px-6 py-3 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-wider text-sm hover:bg-blue-700 transition-all">
                  Export Data
                </button>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <motion.div whileHover={{ y: -2 }} className="bg-slate-900/50 backdrop-blur-xl p-6 rounded-2xl border border-white/5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm font-medium">Total Activities</p>
                    <p className="text-3xl font-black text-white mt-1">{stats.total}</p>
                  </div>
                  <div className="p-3 bg-blue-500/10 rounded-2xl">
                    <ActivityIcon className="text-blue-400" size={24} />
                  </div>
                </div>
              </motion.div>

              <motion.div whileHover={{ y: -2 }} className="bg-slate-900/50 backdrop-blur-xl p-6 rounded-2xl border border-white/5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm font-medium">Sellers</p>
                    <p className="text-3xl font-black text-emerald-400 mt-1">{stats.sellers}</p>
                  </div>
                  <div className="p-3 bg-emerald-500/10 rounded-2xl">
                    <Store className="text-emerald-400" size={24} />
                  </div>
                </div>
              </motion.div>

              <motion.div whileHover={{ y: -2 }} className="bg-slate-900/50 backdrop-blur-xl p-6 rounded-2xl border border-white/5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm font-medium">Partners</p>
                    <p className="text-3xl font-black text-blue-400 mt-1">{stats.partners}</p>
                  </div>
                  <div className="p-3 bg-blue-500/10 rounded-2xl">
                    <Truck className="text-blue-400" size={24} />
                  </div>
                </div>
              </motion.div>

              <motion.div whileHover={{ y: -2 }} className="bg-slate-900/50 backdrop-blur-xl p-6 rounded-2xl border border-white/5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm font-medium">Orders</p>
                    <p className="text-3xl font-black text-amber-400 mt-1">{stats.orders}</p>
                  </div>
                  <div className="p-3 bg-amber-500/10 rounded-2xl">
                    <ShoppingCart className="text-amber-400" size={24} />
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
                  placeholder="Search activities..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-slate-900/50 border border-white/5 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder:text-slate-500"
                />
              </div>
              
              <div className="flex gap-2">
                {['all', 'seller', 'partner', 'order'].map(type => (
                  <button
                    key={type}
                    onClick={() => setFilterType(type)}
                    className={`px-4 py-3 rounded-2xl font-medium text-sm transition-all ${
                      filterType === type
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-900/50 text-slate-400 border border-white/5 hover:bg-slate-800'
                    }`}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                {['today', 'week', 'month'].map(time => (
                  <button
                    key={time}
                    onClick={() => setFilterTime(time)}
                    className={`px-4 py-3 rounded-2xl font-medium text-sm transition-all ${
                      filterTime === time
                        ? 'bg-slate-700 text-white'
                        : 'bg-slate-900/50 text-slate-400 border border-white/5 hover:bg-slate-800'
                    }`}
                  >
                    {time.charAt(0).toUpperCase() + time.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Activities Feed */}
            <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-white/5 overflow-hidden">
              <div className="p-6 border-b border-white/5">
                <h2 className="text-xl font-black text-white">Recent Activities</h2>
              </div>
              
              <div className="divide-y divide-white/5">
                {loading ? (
                  <div className="p-12 text-center">
                    <div className="inline-flex items-center gap-3">
                      <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-slate-400">Loading activities...</span>
                    </div>
                  </div>
                ) : filteredActivities.length === 0 ? (
                  <div className="p-12 text-center">
                    <div className="text-slate-500">
                      <ActivityIcon size={48} className="mx-auto mb-4 opacity-50" />
                      <p>No activities found</p>
                    </div>
                  </div>
                ) : (
                  filteredActivities.map((activity, index) => (
                    <motion.div
                      key={activity.id || index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="p-6 hover:bg-slate-800/30 transition-colors"
                    >
                      <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-xl border ${getActivityColor(activity.type, activity.action)}`}>
                          {getActivityIcon(activity.type, activity.action)}
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-medium text-white mb-1">{activity.message}</p>
                              <div className="flex items-center gap-4 text-sm text-slate-400">
                                <span className="flex items-center gap-1">
                                  <Users size={14} />
                                  {activity.user?.fullName || 'Unknown'}
                                </span>
                                {activity.order && (
                                  <span className="flex items-center gap-1">
                                    <Package size={14} />
                                    Order #{activity.order._id?.slice(-6)?.toUpperCase()}
                                  </span>
                                )}
                                {activity.order?.totalAmount && (
                                  <span className="flex items-center gap-1">
                                    ₹{activity.order.totalAmount}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-slate-500">
                              <Clock size={14} />
                              {formatTime(activity.timestamp)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default Activity
