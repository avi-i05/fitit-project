import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const PromoBanner = () => {
  return (
    <section className="bg-black/85 text-white py-20 px-6 overflow-hidden">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-12">
        
        {/* LEFT CONTENT */}
        <motion.div
          initial={{ opacity: 0, x: -60 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: false }}
          className="max-w-xl"
        >
          <h2 className="text-4xl md:text-5xl font-bold leading-tight">
            Fashion. <br /> Delivered Fast.
          </h2>

          <p className="mt-6 text-gray-300 text-lg">
            Get your favorite styles delivered within
            <span className="text-white font-semibold"> 30–40 minutes</span>.
            Because style shouldn’t wait.
          </p>

          <motion.div
            
            whileTap={{ scale: 0.95 }}
          >
            <Link
              to="/AllProducts"
              className="inline-block mt-8 bg-white text-black px-8 py-3 rounded-md font-semibold"
            >
              Shop Now
            </Link>
          </motion.div>
        </motion.div>

        {/* RIGHT IMAGE BLOCK */}
        <motion.div
          initial={{ opacity: 0, x: 60 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: false }}
          className="w-full md:w-1/2 h-64 md:h-80 bg-gray-800 rounded-xl"
        />
      </div>
    </section>
  );
};

export default PromoBanner;
