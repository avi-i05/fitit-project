import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
const Hero = () => {
  return (
    <section className="bg-black/85 text-white shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-20 lg:py-24 flex flex-col items-center text-center ">

        {/* Small tag */}
        <span className="mb-4 px-3 py-1 text-xs sm:text-sm rounded-full border border-gray-600 text-gray-300 ">
          Fast Fashion • Fast Delivery
        </span>

        {/* Heading */}
        <motion.h1
        initial={{opacity: 0, y:30}}
        whileInView={{opacity:1, y:0}}
        transition={{duration:1, ease:"easeOut"}}
        viewport={{once:false}}
        className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold leading-tight">
          Get Your Style Delivered <br />
          <span className="text-white">Within <span className="text-red-500"
          >30 Minutes</span></span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p 
        initial={{opacity: 0, y:20}}
        animate={{opacity:1, y:0}}
        transition={{duration:1, delay:0.3}}
        className="mt-4 sm:mt-6 text-sm sm:text-base lg:text-lg max-w-2xl text-gray-400">
          Trendy clothes delivered straight to your doorstep.
          Simple. Fast. Reliable.
        </motion.p>

        {/* Buttons */}
        <div className="mt-6 sm:mt-8 lg:mt-10 flex flex-col sm:flex-row gap-3 sm:gap-4 lg:gap-5">
          <Link
            to="/AllProducts"
            className="bg-white text-black px-6 sm:px-8 py-2.5 sm:py-3 rounded-full font-semibold hover:bg-gray-200 transition text-sm sm:text-base"
          >
            Shop Now
          </Link>

          <Link
            to="/about"
            className="border border-gray-500 px-6 sm:px-8 py-2.5 sm:py-3 rounded-full font-semibold text-gray-300 hover:bg-white hover:text-black transition text-sm sm:text-base"
          >
            Learn More
          </Link>
        </div>

        {/* Search Bar */}
        <div className="mt-8 sm:mt-10 lg:mt-12 w-full max-w-2xl mx-auto">
          <form className="flex flex-col sm:flex-row gap-2 sm:gap-0 bg-white/90 rounded-lg overflow-hidden shadow-lg">
            <input 
              type="text" 
              placeholder='Search for Products...' 
              required 
              className="flex-1 px-4 py-3 sm:py-4 outline-none placeholder:text-gray-500 text-gray-800 text-sm sm:text-base"
            />
            <button 
              className="bg-black text-white px-6 sm:px-8 py-3 sm:py-4 font-semibold hover:bg-gray-800 transition-colors cursor-pointer text-sm sm:text-base"
              type='submit'
            >
              Search
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Hero;
