import { useState, useContext } from "react";
import AuthContext from "../../../context/auth/AuthContext";
import { useNavigate } from "react-router-dom";
import ToastContext from "../../../context/ToastContext";
import { motion } from "framer-motion";
import { ShieldCheck, Mail, Lock, LogIn, Loader2, ArrowRight } from "lucide-react";

const AdminLogin = () => {
  const navigate = useNavigate();
  const { showToast } = useContext(ToastContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!email || !password) {
      setError("Please fill in all fields");
      showToast({
        message: "Please fill in all fields",
        type: "error",
      });
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/v1/admin/login`,
        {
          method: "POST",
          credentials: "include", 
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || "Login failed");
        showToast({
          message: data.message || "Login failed",
          type: "error",
        });
        return;
      }

      login(data.admin);

      showToast({
        message: data.message || "Welcome back, Admin!",
        type: "success",
      });
      navigate("/");
    } catch (err) {
      console.error("Error during login:", err);
      setError("Server error. Please try again.");
      showToast({
        message: "Server error. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4 relative overflow-hidden font-sans">
      {/* Animated Background Elements */}
      <motion.div 
        animate={{ 
          scale: [1, 1.2, 1],
          rotate: [0, 90, 0],
          opacity: [0.3, 0.5, 0.3]
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute -top-24 -left-24 w-96 h-96 bg-blue-600/20 rounded-full blur-[100px]"
      />
      <motion.div 
        animate={{ 
          scale: [1, 1.3, 1],
          rotate: [0, -90, 0],
          opacity: [0.2, 0.4, 0.2]
        }}
        transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
        className="absolute -bottom-24 -right-24 w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[120px]"
      />

      <motion.div 
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="max-w-4xl w-full bg-slate-900/50 backdrop-blur-3xl rounded-[3rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] border border-white/10 overflow-hidden flex flex-col md:grid md:grid-cols-2 relative z-10"
      >
        {/* Left Side: Login Form */}
        <div className="p-10 md:p-16 flex flex-col justify-center">
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-blue-600 p-2.5 rounded-2xl text-white shadow-lg shadow-blue-500/20">
                <ShieldCheck size={28} strokeWidth={2.5} />
              </div>
              <span className="text-2xl font-black text-white tracking-tighter uppercase">
                Fit It<span className="text-blue-500">.</span> Admin
              </span>
            </div>
            <h2 className="text-4xl font-black text-white tracking-tighter uppercase leading-none">
              Control <br /> <span className="text-slate-500">Center</span>
            </h2>
            <p className="mt-4 text-slate-400 font-medium text-sm uppercase tracking-[0.2em]">
              Security Authorization Required
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-5">
              <div className="group relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors">
                  <Mail size={18} strokeWidth={2.5} />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Admin Email"
                  className="w-full pl-12 pr-6 py-4 bg-slate-800/50 border-2 border-slate-700 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-slate-800 outline-none transition-all font-bold text-white placeholder:text-slate-600 placeholder:font-medium"
                />
              </div>

              <div className="group relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors">
                  <Lock size={18} strokeWidth={2.5} />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Access Key"
                  className="w-full pl-12 pr-6 py-4 bg-slate-800/50 border-2 border-slate-700 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-slate-800 outline-none transition-all font-bold text-white placeholder:text-slate-600 placeholder:font-medium"
                />
              </div>
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-rose-500/10 border border-rose-500/20 p-4 rounded-xl flex items-center gap-3 text-rose-500"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                <p className="text-xs font-black uppercase tracking-widest leading-none">
                  {error}
                </p>
              </motion.div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full group relative bg-white text-slate-950 py-5 rounded-2xl font-black uppercase tracking-[0.25em] shadow-2xl hover:bg-blue-600 hover:text-white transition-all active:scale-95 disabled:opacity-50 overflow-hidden"
            >
              <span className="relative z-10 flex items-center justify-center gap-3">
                {loading ? (
                  <Loader2 className="animate-spin h-5 w-5" />
                ) : (
                  <>
                    Initialize Session
                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </span>
            </button>
          </form>

          <div className="mt-12 flex items-center justify-between text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">
            <span>Secure System v4.2</span>
            <span className="cursor-pointer hover:text-blue-500 transition-colors">Emergency Reset</span>
          </div>
        </div>

        {/* Right Side: Image/Branding */}
        <div className="hidden md:block relative overflow-hidden bg-slate-800">
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/50 z-10" />
          <motion.img
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 10, repeat: Infinity, repeatType: "reverse" }}
            src="login-image.jpg"
            alt="Admin Authorization"
            className="w-full h-full object-cover opacity-60 grayscale hover:grayscale-0 transition-all duration-1000"
          />
          <div className="absolute bottom-16 left-12 right-12 z-20">
            <div className="h-1 w-12 bg-blue-500 mb-6" />
            <h3 className="text-3xl font-black text-white uppercase tracking-tighter leading-none mb-4">
              Authorized <br /> Personnel Only
            </h3>
            <p className="text-sm text-slate-400 font-medium leading-relaxed">
              This system is protected by multi-layer encryption. Any unauthorized access attempts will be logged and reported to security protocols.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
