import React, { useContext, useState } from "react";
import Sidebar from "../../sidebar/Sidebar";
import Header from "../header/Header";
import { useLoaderData, Link } from "react-router-dom";
import ToastContext from "../../../context/ToastContext.js";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Store, 
  User, 
  Mail, 
  Phone, 
  ShieldCheck, 
  ShieldAlert, 
  MapPin, 
  CreditCard, 
  FileText, 
  Package, 
  ChevronLeft,
  Clock,
  ExternalLink,
  Ban,
  CheckCircle2,
  AlertCircle,
  Database
} from "lucide-react";

function SellerPage() {
  const loaderData = useLoaderData();
  const { showToast } = useContext(ToastContext);

  const [seller, setSeller] = useState(loaderData?.data || {});
  const [loading, setLoading] = useState(false);

  const [products, setProducts] = useState([]);
  const [showProducts, setShowProducts] = useState(false);

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  const {
    _id,
    fullName,
    brandName,
    sellerType,
    storeName,
    storeImage,
    ownerImage,
    email,
    phoneNumber,
    isVerified,
    createdAt,
    govtID,
    govtIDImage,
    gstNumber,
    address = {},
  } = seller;

  const handleVerification = async () => {
    setLoading(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/v1/partners/update-verified/${_id}`,
        {
          method: "PATCH",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (response.ok) {
        setSeller((prev) => ({ ...prev, isVerified: true }));

        showToast({
          message: data.message || "Seller verified successfully",
          type: "success",
        });
      } else {
        showToast({
          message: data.message || "Something went wrong",
          type: "error",
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const blockSeller = async () => {
    setLoading(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/v1/partners/block-seller/${_id}`,
        {
          method: "PATCH",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (response.ok) {
        setSeller((prev) => ({
          ...prev,
          isVerified: false,
          isBlocked: true,
        }));

        showToast({
          message: "Seller blocked successfully",
          type: "success",
        });
      } else {
        showToast({
          message: data.message || "Something went wrong",
          type: "error",
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getSellerProducts = async (pageNumber = 1) => {
    setLoading(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/v1/products/seller-products/${_id}?page=${pageNumber}&limit=9`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (response.ok) {
        setProducts(data.data.products || []);
        setPagination(data.data.pagination);
        setPage(pageNumber);
        setShowProducts(true);
      } else {
        showToast({
          message: data.message || "Failed to load products",
          type: "error",
        });
      }
    } catch (error) {
      console.error("Error fetching seller products:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex font-sans selection:bg-blue-500/30">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="p-8 md:p-12">
          {/* Back Button */}
          <Link 
            to="/seller" 
            className="inline-flex items-center gap-2 text-slate-500 hover:text-white transition-colors mb-8 text-[10px] font-black uppercase tracking-[0.2em]"
          >
            <ChevronLeft size={14} strokeWidth={3} />
            Return to Registry
          </Link>

          {/* Profile Header */}
          <div className="bg-slate-900/50 backdrop-blur-xl p-8 rounded-[3rem] border border-white/5 shadow-2xl flex flex-col md:flex-row items-center gap-8 relative overflow-hidden mb-8">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-3xl -mr-32 -mt-32" />
            
            <div className="relative group">
              <div className="h-32 w-32 bg-slate-800 rounded-[2.5rem] border border-white/10 overflow-hidden flex items-center justify-center text-white text-4xl font-black shadow-xl transition-transform duration-500 group-hover:scale-105">
                {ownerImage ? (
                  <img src={ownerImage} alt="" className="w-full h-full object-cover" />
                ) : (
                  fullName?.charAt(0) || 'S'
                )}
              </div>
              <div className={`absolute -bottom-2 -right-2 p-2.5 rounded-xl border-4 border-slate-900 text-white shadow-lg ${isVerified ? 'bg-emerald-500' : 'bg-amber-500'}`}>
                {isVerified ? <ShieldCheck size={16} strokeWidth={3} /> : <Clock size={16} strokeWidth={3} />}
              </div>
            </div>

            <div className="flex-1 text-center md:text-left">
              <h2 className="text-4xl font-black text-white tracking-tighter uppercase">{brandName}</h2>
              <p className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] mt-2 flex items-center justify-center md:justify-start gap-2">
                Merchant Node ID: <span className="text-blue-500">#{_id?.slice(-8).toUpperCase()}</span>
              </p>
              
              <div className="flex flex-wrap justify-center md:justify-start gap-3 mt-6">
                <span className="px-4 py-1.5 bg-slate-800 text-slate-300 text-[10px] font-black rounded-full border border-white/5 uppercase tracking-widest">
                  {sellerType || 'Standard Partner'}
                </span>
                <span className={`px-4 py-1.5 text-[10px] font-black rounded-full border uppercase tracking-widest flex items-center gap-2 ${isVerified ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'}`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${isVerified ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                  {isVerified ? 'Verified Merchant' : 'Verification Pending'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              {!isVerified && (
                <button 
                  onClick={handleVerification}
                  disabled={loading}
                  className="px-8 py-4 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-blue-500/20 transition-all hover:bg-blue-700 active:scale-95 disabled:opacity-50 flex items-center gap-2"
                >
                  <CheckCircle2 size={16} strokeWidth={2.5} />
                  Authorize Partner
                </button>
              )}
              <button 
                onClick={blockSeller}
                disabled={loading}
                className="px-8 py-4 bg-rose-500/10 text-rose-500 border border-rose-500/20 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all hover:bg-rose-500 hover:text-white active:scale-95 disabled:opacity-50 flex items-center gap-2"
              >
                <Ban size={16} strokeWidth={2.5} />
                Terminate Access
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              {/* Metadata Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-slate-900/50 backdrop-blur-xl p-8 rounded-[3rem] border border-white/5 shadow-xl"
                >
                  <h3 className="text-xs font-black text-white uppercase tracking-[0.3em] border-b border-white/5 pb-6 mb-8 flex items-center gap-3">
                    <User size={16} className="text-blue-500" /> 
                    Identity & Contact
                  </h3>
                  <div className="space-y-6">
                    <div>
                      <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2">Legal Representative</p>
                      <p className="text-sm font-bold text-slate-200 uppercase tracking-wide">{fullName}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2">System Email</p>
                      <p className="text-sm font-bold text-slate-200 tracking-wide">{email}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2">Direct Node</p>
                      <p className="text-sm font-bold text-slate-200 tracking-wide">{phoneNumber || 'Unlinked'}</p>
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
                    <FileText size={16} className="text-purple-500" /> 
                    Compliance & Tax
                  </h3>
                  <div className="space-y-6">
                    <div>
                      <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2">Government Key (ID)</p>
                      <p className="text-sm font-bold text-slate-200 uppercase tracking-wide">{govtID || 'Not Provided'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2">GST Registry</p>
                      <p className="text-sm font-bold text-slate-200 uppercase tracking-wide">{gstNumber || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2">Operational Since</p>
                      <p className="text-sm font-bold text-slate-200 tabular-nums">{createdAt ? new Date(createdAt).toLocaleDateString() : '—'}</p>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Address Node */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-slate-900/50 backdrop-blur-xl p-8 rounded-[3rem] border border-white/5 shadow-xl"
              >
                <h3 className="text-xs font-black text-white uppercase tracking-[0.3em] border-b border-white/5 pb-6 mb-8 flex items-center gap-3">
                  <MapPin size={16} className="text-rose-500" /> 
                  Geospatial Node (Base)
                </h3>
                <div className="flex items-start gap-6">
                  <div className="p-4 bg-rose-500/10 text-rose-500 rounded-2xl border border-rose-500/20">
                    <MapPin size={24} strokeWidth={2.5} />
                  </div>
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-slate-200 uppercase tracking-wide">{address.addressLine1}</p>
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-widest">{address.addressLine2 || 'Secondary Line Empty'}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-black text-white uppercase tracking-tighter">{address.city}, {address.state}</p>
                      <p className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.2em]">{address.postalCode} • {address.country}</p>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Product Registry Section */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-slate-900/50 backdrop-blur-xl p-8 rounded-[3rem] border border-white/5 shadow-xl"
              >
                <div className="flex justify-between items-center border-b border-white/5 pb-6 mb-8">
                  <h3 className="text-xs font-black text-white uppercase tracking-[0.3em] flex items-center gap-3">
                    <Package size={16} className="text-emerald-500" /> 
                    Inventory Registry
                  </h3>
                  {!showProducts && (
                    <button 
                      onClick={() => getSellerProducts(1)}
                      className="px-6 py-2.5 bg-slate-800 text-slate-300 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all active:scale-95"
                    >
                      Initialize Scan
                    </button>
                  )}
                </div>

                {showProducts ? (
                  <div className="space-y-8">
                    {products.length === 0 ? (
                      <div className="text-center py-12">
                        <div className="p-4 bg-slate-800 rounded-full inline-block mb-4">
                          <Package size={32} className="text-slate-600" />
                        </div>
                        <p className="text-xs font-black text-slate-500 uppercase tracking-widest">No SKU nodes registered</p>
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {products.map((product) => (
                            <div key={product._id} className="bg-slate-800/30 p-6 rounded-[2rem] border border-white/5 group hover:bg-slate-800/50 transition-all">
                              <h4 className="font-black text-white text-sm uppercase tracking-tight mb-2 group-hover:text-blue-500 transition-colors">{product.productName}</h4>
                              <p className="text-[10px] text-slate-500 font-medium line-clamp-2 mb-4 leading-relaxed">{product.description}</p>
                              <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
                                <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">{product.variants?.length || 0} Variants</span>
                                <span className="text-[9px] font-black text-blue-500 uppercase tracking-widest">Active SKU</span>
                              </div>
                            </div>
                          ))}
                        </div>
                        
                        {pagination && pagination.totalPages > 1 && (
                          <div className="flex justify-center items-center gap-4 pt-8">
                            <button 
                              disabled={page === 1}
                              onClick={() => getSellerProducts(page - 1)}
                              className="p-3 bg-slate-800 text-slate-400 rounded-xl hover:text-white disabled:opacity-20 transition-all"
                            >
                              <ChevronLeft size={18} strokeWidth={3} />
                            </button>
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Page {page} / {pagination.totalPages}</span>
                            <button 
                              disabled={page === pagination.totalPages}
                              onClick={() => getSellerProducts(page + 1)}
                              className="p-3 bg-slate-800 text-slate-400 rounded-xl hover:text-white disabled:opacity-20 transition-all"
                            >
                              <ChevronLeft size={18} strokeWidth={3} className="rotate-180" />
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12 opacity-30">
                    <Database size={48} className="mx-auto text-slate-600 mb-4" />
                    <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Awaiting Manual Initialization</p>
                  </div>
                )}
              </motion.div>
            </div>

            {/* Side Panel: Documents & Visuals */}
            <div className="space-y-8">
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-slate-900/50 backdrop-blur-xl p-8 rounded-[3rem] border border-white/5 shadow-xl overflow-hidden"
              >
                <h3 className="text-xs font-black text-white uppercase tracking-[0.3em] mb-8">Node Artifacts</h3>
                
                <div className="space-y-8">
                  {storeImage && (
                    <div className="space-y-3">
                      <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em]">Storefront Interface</p>
                      <div className="aspect-video rounded-[2rem] overflow-hidden border border-white/5 shadow-inner">
                        <img src={storeImage} alt="" className="w-full h-full object-cover" />
                      </div>
                    </div>
                  )}

                  {govtIDImage && (
                    <div className="space-y-3">
                      <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em]">Compliance Document</p>
                      <div className="aspect-[4/3] rounded-[2rem] overflow-hidden border border-white/5 relative group cursor-pointer">
                        <img src={govtIDImage} alt="" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                        <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <ExternalLink size={24} className="text-white" />
                        </div>
                      </div>
                    </div>
                  )}

                  {!storeImage && !govtIDImage && (
                    <div className="text-center py-12">
                      <AlertCircle size={32} className="mx-auto text-slate-700 mb-4" />
                      <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest leading-relaxed">No visual artifacts available for this node registry</p>
                    </div>
                  )}
                </div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-gradient-to-br from-indigo-600 to-purple-700 p-8 rounded-[3rem] text-white relative overflow-hidden shadow-2xl shadow-indigo-500/20"
              >
                <div className="absolute top-0 right-0 p-6 opacity-10">
                  <ShieldCheck size={120} />
                </div>
                <div className="relative z-10">
                  <h4 className="text-xl font-black uppercase tracking-tight mb-2">Merchant Audit</h4>
                  <p className="text-xs font-bold text-indigo-100 uppercase tracking-widest mb-6 opacity-80">Security Protocol v4.2</p>
                  <p className="text-sm font-medium leading-relaxed opacity-90 mb-8">Verification status determines global market visibility and transaction limits.</p>
                  <button className="w-full py-4 bg-white text-indigo-600 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:scale-[1.02] active:scale-95 transition-all">
                    Initiate Deep Audit
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default SellerPage;