import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Truck, Shield, Clock, MapPin, ChevronRight, BarChart } from "lucide-react";

const LandingPage = () => {
  return (
    <div className="bg-white">
      {/* Hero Section */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32 flex flex-col lg:flex-row items-center gap-12">
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex-1 space-y-8"
        >
          <h1 className="text-5xl lg:text-7xl font-extrabold text-gray-900 leading-tight">
            Deliver More, <span className="text-blue-600">Earn Better.</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-xl leading-relaxed">
            Join the fastest growing Fit It Logistics network. Manage deliveries, track earnings, and grow your business with our partner portal.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link to="/register" className="flex items-center justify-center gap-2 bg-blue-600 text-white px-8 py-4 rounded-xl text-lg font-bold hover:bg-blue-700 transition shadow-xl group">
              Get Started Now <ChevronRight className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/login" className="flex items-center justify-center bg-gray-100 text-gray-900 px-8 py-4 rounded-xl text-lg font-bold hover:bg-gray-200 transition">
              Partner Login
            </Link>
          </div>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex-1 relative"
        >
          <div className="bg-blue-600/5 absolute -inset-4 rounded-3xl -rotate-2" />
          <img 
            src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80" 
            alt="Logistics" 
            className="rounded-2xl shadow-2xl relative z-10"
          />
        </motion.div>
      </header>

      {/* Features */}
      <section className="bg-gray-50 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900">Why Partner With Us?</h2>
            <p className="text-gray-600 mt-4 max-w-2xl mx-auto">We provide the tools and support you need to succeed in the delivery business.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { icon: Shield, title: "Secure Payments", desc: "Get paid on time, every time with our automated billing system." },
              { icon: Clock, title: "Flexible Schedule", desc: "Choose your own working hours and service areas." },
              { icon: BarChart, title: "Real-time Tracking", desc: "Monitor your deliveries and earnings with detailed analytics." }
            ].map((f, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition"
              >
                <div className="bg-blue-100 w-14 h-14 rounded-xl flex items-center justify-center mb-6">
                  <f.icon className="text-blue-600" size={28} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{f.title}</h3>
                <p className="text-gray-600 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer Removed from here, handled in App.jsx */}
    </div>
  );
};

export default LandingPage;