import React from "react";
import { motion } from "framer-motion";

const StayInLoop = () => {
  return (
    <section className="py-20 px-6 bg-white ">
      <div className="max-w-4xl mx-auto text-center ">
        
        {/* Heading */}
        <motion.h2
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: false }}
          className="text-4xl text-black/85 font-bold mb-4"
        >
          Stay In The Loop
          <div className="w-100 mt-2 h-[1px] bg-black mx-auto mb-12"></div>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: false }}
          className="text-gray-600 mb-8"
        >
          Be the first to know about new drops, exclusive offers, and fast-delivery updates.
        </motion.p>

        {/* Form */}
        <motion.form
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.3 }}
          viewport={{ once: false }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <input
            type="email"
            placeholder="Enter your email"
            className="w-full sm:w-96 px-5 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black"
            required
          />

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="submit"
            className="bg-black cursor-pointer text-white px-8 py-3 rounded-md font-semibold"
          >
            Subscribe
          </motion.button>
        </motion.form>

      </div>
    </section>
  );
};

export default StayInLoop;
