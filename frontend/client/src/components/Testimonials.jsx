import React from "react";
import { motion } from "framer-motion";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Aarav Sharma",
    review:
      "Delivery was insanely fast! Ordered a hoodie and got it within 35 minutes. Quality is top-notch.",
  },
  {
    name: "Riya Mehta",
    review:
      "Absolutely love the minimal designs. The fit is perfect and customer support is super helpful.",
  },
  {
    name: "Kabir Singh",
    review:
      "Best fashion delivery concept ever. Fast, reliable, and stylish. FIT.IT is my go-to now.",
  },
];

const Testimonials = () => {
  return (
    <section className="py-20 px-6 bg-gray-50">
      <div className="max-w-7xl mx-auto text-center">

        {/* Heading */}
        <motion.h2
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: false }}
          className="text-4xl text-black/85 font-bold mb-4"
        >
          What Our Customers Say
        </motion.h2>

        <div className="w-100 h-[1px] bg-black mx-auto mb-12"></div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              viewport={{ once: false }}
              className="bg-white p-8 rounded-xl shadow-sm hover:shadow-lg transition duration-300"
            >
              {/* Stars */}
              <div className="flex justify-center mb-4 text-yellow-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={18} fill="currentColor" />
                ))}
              </div>

              <p className="text-gray-600 text-sm mb-6">
                "{item.review}"
              </p>

              <h4 className="font-semibold text-lg">
                {item.name}
              </h4>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
