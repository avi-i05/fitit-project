import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { LogIn, Mail, Lock, Loader2 } from "lucide-react";
import AuthContext from "../context/Auth/AuthContext";
import toast from "react-hot-toast";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    const result = await login(email, password);
    if (result.success) {
      toast.success("Welcome back!");
      navigate("/dashboard");
    } else {
      toast.error(result.message);
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 relative overflow-hidden font-sans">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 -left-20 w-96 h-96 bg-blue-100/50 rounded-full blur-3xl opacity-50" />
      <div className="absolute bottom-0 -right-20 w-96 h-96 bg-indigo-100/50 rounded-full blur-3xl opacity-50" />
      
      <motion.div 
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="max-w-md w-full space-y-10 bg-white/80 backdrop-blur-2xl p-10 rounded-[2.5rem] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.08)] border border-white relative z-10"
      >
        <div className="text-center">
          <div className="mx-auto h-20 w-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl flex items-center justify-center mb-6 shadow-xl shadow-blue-200 rotate-3">
            <LogIn className="h-10 w-10 text-white" />
          </div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">Fit It Login</h2>
          <p className="mt-3 text-sm text-slate-500 font-medium uppercase tracking-[0.15em]">Access your Fit It console</p>
        </div>

        <form className="mt-10 space-y-8" onSubmit={handleLogin}>
          <div className="space-y-5">
            <div className="group relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
                <Mail size={20} strokeWidth={2.5} />
              </div>
              <input
                type="email"
                required
                className="w-full pl-12 pr-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white outline-none transition-all font-bold text-slate-900 placeholder:text-slate-400 placeholder:font-medium"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="group relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
                <Lock size={20} strokeWidth={2.5} />
              </div>
              <input
                type="password"
                required
                className="w-full pl-12 pr-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white outline-none transition-all font-bold text-slate-900 placeholder:text-slate-400 placeholder:font-medium"
                placeholder="Secure Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <input type="checkbox" id="remember" className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
              <label htmlFor="remember" className="text-xs font-bold text-slate-500 uppercase tracking-wider cursor-pointer">Remember Me</label>
            </div>
            <a href="#" className="text-xs font-black text-blue-600 uppercase tracking-wider hover:underline">Forgot?</a>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full relative group bg-slate-900 text-white py-5 rounded-2xl font-black uppercase tracking-[0.2em] shadow-2xl shadow-slate-200 hover:bg-blue-600 transition-all active:scale-95 disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2 className="animate-spin h-6 w-6 mx-auto" />
            ) : (
              <span className="flex items-center justify-center gap-3">
                Authorize Access
                <LogIn size={18} />
              </span>
            )}
          </button>
        </form>

        <div className="text-center pt-4">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.1em]">
            New to the network?{" "}
            <Link to="/register" className="text-blue-600 hover:text-blue-700 underline underline-offset-8 decoration-2 decoration-blue-100 hover:decoration-blue-600 transition-all ml-1">
              Apply to Join
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;