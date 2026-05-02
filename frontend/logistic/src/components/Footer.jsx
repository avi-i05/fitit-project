import { Link } from "react-router-dom";
import { Truck, Mail, Phone, MapPin } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-slate-950 text-white pt-24 pb-12 border-t border-slate-900 font-sans relative overflow-hidden">
      {/* Subtle Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent" />
      
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-20">
          {/* Brand and Description */}
          <div className="space-y-8">
            <Link to="/" className="flex items-center gap-3 text-2xl font-black text-white group">
              <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-900/20 group-hover:scale-110 transition-transform">
                <Truck size={28} strokeWidth={2.5} />
              </div>
              <span className="tracking-tighter uppercase">Fit It<span className="text-blue-500">.</span></span>
            </Link>
            <p className="text-slate-400 leading-relaxed text-sm font-medium">
              Revolutionizing last-mile delivery with real-time intelligence and seamless partner integration. The future of Fit It is here.
            </p>
            <div className="flex gap-4">
              {[
                { path: "M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z", label: "Facebook" },
                { path: "M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z", label: "Twitter" },
                { path: "M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z", label: "Instagram" },
                { path: "M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z", label: "LinkedIn" }
              ].map((social, i) => (
                <a key={i} href="#" className="p-3 bg-slate-900 rounded-xl hover:bg-blue-600 transition-all text-slate-400 hover:text-white border border-slate-800 hover:border-blue-500 hover:-translate-y-1 shadow-sm" aria-label={social.label}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={social.path}></path></svg>
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-black mb-8 text-white uppercase tracking-[0.25em]">Navigation</h3>
            <ul className="space-y-5">
              <li><Link to="/" className="text-slate-400 hover:text-blue-400 transition-colors text-sm font-bold uppercase tracking-wider">Home Base</Link></li>
              <li><Link to="/register" className="text-slate-400 hover:text-blue-400 transition-colors text-sm font-bold uppercase tracking-wider">Partner Application</Link></li>
              <li><Link to="/login" className="text-slate-400 hover:text-blue-400 transition-colors text-sm font-bold uppercase tracking-wider">Secure Login</Link></li>
              <li><Link to="/dashboard" className="text-slate-400 hover:text-blue-400 transition-colors text-sm font-bold uppercase tracking-wider">Control Console</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-xs font-black mb-8 text-white uppercase tracking-[0.25em]">Ecosystem</h3>
            <ul className="space-y-5">
              <li><a href="#" className="text-slate-400 hover:text-blue-400 transition-colors text-sm font-bold uppercase tracking-wider">Our Vision</a></li>
              <li><a href="#" className="text-slate-400 hover:text-blue-400 transition-colors text-sm font-bold uppercase tracking-wider">Open Positions</a></li>
              <li><a href="#" className="text-slate-400 hover:text-blue-400 transition-colors text-sm font-bold uppercase tracking-wider">Legal Framework</a></li>
              <li><a href="#" className="text-slate-400 hover:text-blue-400 transition-colors text-sm font-bold uppercase tracking-wider">Partner Terms</a></li>
            </ul>
          </div>

          {/* Contact Support */}
          <div>
            <h3 className="text-xs font-black mb-8 text-white uppercase tracking-[0.25em]">Direct Support</h3>
            <ul className="space-y-6">
              <li className="flex items-center gap-4 group cursor-pointer">
                <div className="p-2.5 bg-slate-900 rounded-lg text-blue-500 group-hover:bg-blue-600 group-hover:text-white transition-all">
                  <Mail size={18} strokeWidth={2.5} />
                </div>
                <span className="text-slate-400 text-sm font-bold group-hover:text-white transition-colors">ops@fitit.com</span>
              </li>
              <li className="flex items-center gap-4 group cursor-pointer">
                <div className="p-2.5 bg-slate-900 rounded-lg text-emerald-500 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                  <Phone size={18} strokeWidth={2.5} />
                </div>
                <span className="text-slate-400 text-sm font-bold group-hover:text-white transition-colors">+1 (888) LOG-PRO</span>
              </li>
              <li className="flex items-start gap-4 group cursor-pointer">
                <div className="p-2.5 bg-slate-900 rounded-lg text-rose-500 group-hover:bg-rose-600 group-hover:text-white transition-all shrink-0">
                  <MapPin size={18} strokeWidth={2.5} />
                </div>
                <span className="text-slate-400 text-sm font-bold leading-relaxed group-hover:text-white transition-colors">123 Fit It Way, Delivery District, San Francisco, CA</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-10 border-t border-slate-900 flex flex-col md:flex-row justify-between items-center gap-6 text-[10px] text-slate-500 font-black uppercase tracking-[0.3em]">
          <p>© 2026 Fit It Logistics Ecosystem. All rights reserved.</p>
          <div className="flex gap-8">
            <span className="hover:text-slate-300 cursor-pointer transition-colors">v4.2.0 Stable</span>
            <span className="hover:text-slate-300 cursor-pointer transition-colors">Privacy Priority</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;