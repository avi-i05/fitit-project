import React, { useMemo } from 'react'
import Sidebar from '../../sidebar/Sidebar'
import Header from '../header/Header'
import { motion } from 'framer-motion'
import {
  useLoaderData,
  Link,
  useNavigate,
  useSearchParams
} from 'react-router-dom'
import { 
  Store, 
  Search, 
  Filter, 
  ChevronLeft, 
  ChevronRight,
  ShieldCheck,
  ShieldAlert,
  Mail,
  Phone,
  ArrowRight,
  Store as StoreIcon,
  BadgeCheck,
  Clock
} from 'lucide-react'



function Seller() {
  const data = useLoaderData()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const sellers = useMemo(() => {
    return data?.data?.sellers || []
  }, [data])

  const pagination = useMemo(() => {
    return data?.data?.pagination || {}
  }, [data])

  const page = pagination.page || 1
  const totalPages = pagination.totalPages || 1
  const limit = pagination.limit || 10

  const changePage = (newPage) => {
    const params = new URLSearchParams(searchParams)
    params.set('page', newPage)
    params.set('limit', limit)
    navigate(`?${params.toString()}`)
  }

  return (
    <div className="min-h-screen bg-slate-950 flex font-sans selection:bg-blue-500/30">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="p-8 md:p-12">
          {/* Header Section */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-4xl font-black text-white tracking-tighter uppercase">Seller Network</h1>
                <span className="px-3 py-1 bg-blue-500/10 text-blue-500 text-[10px] font-black rounded-full border border-blue-500/20 tracking-widest uppercase">
                  {pagination.totalCount || 0} Partners
                </span>
              </div>
              <p className="text-slate-500 font-medium text-sm uppercase tracking-[0.15em]">Management of global seller and merchant nodes</p>
            </div>

            <div className="flex items-center gap-4">
              <button className="p-3 bg-slate-900/50 border border-white/5 rounded-2xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all shadow-xl">
                <Filter size={20} strokeWidth={2.5} />
              </button>
              <div className="relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={18} strokeWidth={2.5} />
                <input 
                  type="text" 
                  placeholder="Search sellers..." 
                  className="bg-slate-900/50 border border-white/5 rounded-2xl py-3 pl-12 pr-6 text-xs text-white focus:outline-none focus:border-blue-500 transition-all font-bold placeholder:text-slate-600 uppercase tracking-widest w-64"
                />
              </div>
            </div>
          </div>

          {/* Table Container */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-900/50 backdrop-blur-xl rounded-[3rem] border border-white/5 shadow-2xl overflow-hidden"
          >
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="text-left border-b border-white/5">
                    <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Merchant</th>
                    <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Contact Node</th>
                    <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Tier</th>
                    <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Auth Status</th>
                    <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Verification</th>
                    <th className="px-8 py-6"></th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/5">
                  {sellers.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-8 py-24 text-center">
                        <div className="flex flex-col items-center gap-4">
                          <div className="p-6 bg-slate-800 rounded-full text-slate-600">
                            <StoreIcon size={48} strokeWidth={1} />
                          </div>
                          <p className="text-sm font-black text-slate-500 uppercase tracking-widest">No active merchant nodes found</p>
                        </div>
                      </td>
                    </tr>
                  ) : sellers.map((seller) => (
                    <tr key={seller._id} className="group hover:bg-white/[0.02] transition-colors">
                      <td className="px-8 py-6">
                        <Link to={`/seller/${seller._id}`} className="flex items-center gap-4 group/merchant">
                          <div className="h-12 w-12 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl flex items-center justify-center text-slate-400 group-hover/merchant:text-blue-500 border border-white/5 transition-all">
                            <StoreIcon size={24} strokeWidth={2.5} />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-[11px] font-black text-white group-hover/merchant:text-blue-500 transition-colors uppercase tracking-wider">{seller.brandName}</span>
                            <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">#{seller._id.slice(-8).toUpperCase()}</span>
                          </div>
                        </Link>
                      </td>

                      <td className="px-8 py-6">
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center gap-2 text-slate-400">
                            <Mail size={12} className="text-slate-600" />
                            <span className="text-[10px] font-bold uppercase tracking-wide">{seller.email}</span>
                          </div>
                          <div className="flex items-center gap-2 text-slate-400">
                            <Phone size={12} className="text-slate-600" />
                            <span className="text-[10px] font-bold uppercase tracking-wide">{seller.phoneNumber || 'N/A'}</span>
                          </div>
                        </div>
                      </td>

                      <td className="px-8 py-6">
                        <span className="px-3 py-1 bg-slate-800 text-slate-400 text-[9px] font-black uppercase tracking-[0.15em] rounded-xl border border-white/5">
                          {seller.sellerType || 'Standard'}
                        </span>
                      </td>

                      <td className="px-8 py-6">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${seller.isVerified ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]'}`} />
                          <span className={`text-[10px] font-black uppercase tracking-widest ${seller.isVerified ? 'text-emerald-500' : 'text-rose-500'}`}>
                            {seller.isVerified ? 'Authorized' : 'Pending Review'}
                          </span>
                        </div>
                      </td>

                      <td className="px-8 py-6">
                        {seller.isVerified ? (
                          <div className="flex items-center gap-2 text-blue-500">
                            <BadgeCheck size={16} strokeWidth={2.5} />
                            <span className="text-[9px] font-black uppercase tracking-widest">Verified Merchant</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-slate-600">
                            <Clock size={16} strokeWidth={2.5} />
                            <span className="text-[9px] font-black uppercase tracking-widest">Manual Audit</span>
                          </div>
                        )}
                      </td>

                      <td className="px-8 py-6 text-right">
                        <Link 
                          to={`/seller/${seller._id}`}
                          className="p-2.5 bg-slate-800 hover:bg-blue-600 text-slate-400 hover:text-white rounded-xl transition-all inline-block group/btn"
                        >
                          <ArrowRight size={16} strokeWidth={3} className="group-hover/btn:translate-x-0.5 transition-transform" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-8 py-6 bg-slate-900/30 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-6">
              <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">
                Page {page} of {totalPages} <span className="mx-2 opacity-30">|</span> Total Records: {pagination.totalCount}
              </p>

              <div className="flex items-center gap-3">
                <button
                  disabled={page <= 1}
                  onClick={() => changePage(page - 1)}
                  className="p-3 bg-slate-800 text-slate-400 hover:text-white rounded-xl disabled:opacity-20 disabled:cursor-not-allowed transition-all border border-white/5"
                >
                  <ChevronLeft size={18} strokeWidth={3} />
                </button>
                <div className="flex gap-2">
                  {[...Array(Math.min(3, totalPages))].map((_, i) => {
                    const pageNum = i + 1;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => changePage(pageNum)}
                        className={`w-10 h-10 rounded-xl text-[10px] font-black transition-all ${page === pageNum ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'bg-slate-800 text-slate-500 hover:text-white'}`}
                      >
                        {pageNum}
                      </button>
                    )
                  })}
                </div>
                <button
                  disabled={page >= totalPages}
                  onClick={() => changePage(page + 1)}
                  className="p-3 bg-slate-800 text-slate-400 hover:text-white rounded-xl disabled:opacity-20 disabled:cursor-not-allowed transition-all border border-white/5"
                >
                  <ChevronRight size={18} strokeWidth={3} />
                </button>
              </div>
            </div>
          </motion.div>
        </main>
      </div>
    </div>
  )
}

export default Seller;
