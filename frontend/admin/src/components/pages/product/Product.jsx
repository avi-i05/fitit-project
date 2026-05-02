import React, { useMemo } from 'react'
import Sidebar from '../../sidebar/Sidebar'
import Header from '../header/Header'
import { motion } from 'framer-motion'
import {
  useLoaderData,
  useNavigate,
  useSearchParams,
  Link
} from 'react-router-dom'
import { 
  Package, 
  Search, 
  Filter, 
  ChevronLeft, 
  ChevronRight,
  Box,
  Layers,
  Activity,
  AlertCircle,
  Calendar,
  ArrowRight,
  Database
} from 'lucide-react'

function Product() {
  const data = useLoaderData()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const products = useMemo(() => {
    return data?.data?.items || []
  }, [data])

  const pagination = useMemo(() => {
    return data?.data?.pagination || {}
  }, [data])

  const page = pagination.page || 1
  const totalPages = pagination.totalPages || 1
  const limit = pagination.limit || 20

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
                <h1 className="text-4xl font-black text-white tracking-tighter uppercase">Inventory Master</h1>
                <span className="px-3 py-1 bg-blue-500/10 text-blue-500 text-[10px] font-black rounded-full border border-blue-500/20 tracking-widest uppercase">
                  {pagination.totalCount || 0} SKU Nodes
                </span>
              </div>
              <p className="text-slate-500 font-medium text-sm uppercase tracking-[0.15em]">Global product catalog and variant management</p>
            </div>

            <div className="flex items-center gap-4">
              <button className="p-3 bg-slate-900/50 border border-white/5 rounded-2xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all shadow-xl">
                <Filter size={20} strokeWidth={2.5} />
              </button>
              <div className="relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={18} strokeWidth={2.5} />
                <input 
                  type="text" 
                  placeholder="Search catalog..." 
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
                    <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Product SKU</th>
                    <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Variants</th>
                    <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Stock Level</th>
                    <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Live Status</th>
                    <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Temporal</th>
                    <th className="px-8 py-6"></th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/5">
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-8 py-24 text-center">
                        <div className="flex flex-col items-center gap-4">
                          <div className="p-6 bg-slate-800 rounded-full text-slate-600">
                            <Database size={48} strokeWidth={1} />
                          </div>
                          <p className="text-sm font-black text-slate-500 uppercase tracking-widest">No product nodes in registry</p>
                        </div>
                      </td>
                    </tr>
                  ) : products.map((product) => {
                    const totalStock = product.variants?.reduce((sum, v) => sum + v.stock, 0)
                    const isActive = product.variants?.some(v => v.isActive)

                    return (
                      <tr key={product._id} className="group hover:bg-white/[0.02] transition-colors">
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                            <div className="h-12 w-12 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-blue-500 border border-white/5 transition-all overflow-hidden">
                              {product.productImages && product.productImages[0] ? (
                                <img src={product.productImages[0]} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <Package size={24} strokeWidth={2.5} />
                              )}
                            </div>
                            <div className="flex flex-col">
                              <span className="text-[11px] font-black text-white uppercase tracking-wider">{product.productName}</span>
                              <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">ID: #{product._id.slice(-8).toUpperCase()}</span>
                            </div>
                          </div>
                        </td>

                        <td className="px-8 py-6">
                          <div className="flex items-center gap-2">
                            <div className="p-1.5 rounded-lg bg-slate-800 text-slate-500">
                              <Layers size={14} />
                            </div>
                            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                              {product.variants?.length || 0} Options
                            </span>
                          </div>
                        </td>

                        <td className="px-8 py-6">
                          <div className="flex flex-col gap-1.5">
                            <div className="flex items-center gap-2">
                              <div className={`w-1.5 h-1.5 rounded-full ${totalStock > 10 ? 'bg-emerald-500' : 'bg-rose-500 animate-pulse'}`} />
                              <span className="text-sm font-black text-slate-200 tabular-nums">{totalStock}</span>
                            </div>
                            <div className="w-24 h-1 bg-slate-800 rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full ${totalStock > 10 ? 'bg-emerald-500' : 'bg-rose-500'}`} 
                                style={{ width: `${Math.min(100, (totalStock / 100) * 100)}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        <td className="px-8 py-6">
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]'}`} />
                            <span className={`text-[10px] font-black uppercase tracking-widest ${isActive ? 'text-emerald-500' : 'text-rose-500'}`}>
                              {isActive ? 'Market Active' : 'Offline'}
                            </span>
                          </div>
                        </td>

                        <td className="px-8 py-6">
                          <div className="flex items-center gap-2 text-slate-500 group-hover:text-slate-300 transition-colors">
                            <Calendar size={14} />
                            <span className="text-[10px] font-black uppercase tracking-widest tabular-nums">
                              {new Date(product.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </td>

                        <td className="px-8 py-6 text-right">
                          <button className="p-2.5 bg-slate-800 hover:bg-blue-600 text-slate-400 hover:text-white rounded-xl transition-all inline-block group/btn">
                            <ArrowRight size={16} strokeWidth={3} className="group-hover/btn:translate-x-0.5 transition-transform" />
                          </button>
                        </td>
                      </tr>
                    )
                  })}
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

export default Product;
