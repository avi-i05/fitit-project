import React from "react";
import { Truck, ShieldCheck, RefreshCcw, Headphones } from "lucide-react";

const WhyChooseUs = () => {
  const features = [
    {
      icon: <Truck size={32} />,
      title: "30-40 Min Delivery",
      desc: "Get your fashion delivered super fast at your doorstep.",
    },
    {
      icon: <ShieldCheck size={32} />,
      title: "Secure Payments",
      desc: "All transactions are encrypted and completely secure.",
    },
    {
      icon: <RefreshCcw size={32} />,
      title: "Easy Returns",
      desc: "Simple 7-day return & exchange policy.",
    },
    {
      icon: <Headphones size={32} />,
      title: "24/7 Support",
      desc: "Our team is always available to assist you.",
    },
  ];

  return (
    <section className="py-20 px-6 bg-white">
      <div className="max-w-7xl mx-auto text-center">
        
        {/* Heading */}
        <h2 className="text-4xl font-bold tracking-wide mb-4 text-black/85">
          Why Choose FIT.IT
        </h2>
        <div className="w-100 h-[1px] bg-black mx-auto mb-12"></div>

        {/* Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 ">
          {features.map((item, index) => (
            <div
              key={index}
              className="group border border-gray-200 p-8 rounded-lg hover:bg-black/85 hover:text-white transition duration-700 cursor-pointer"
            >
              <div className="flex justify-center mb-5 text-black group-hover:text-white transition">
                {item.icon}
              </div>
              <h3 className="text-lg font-semibold mb-3">
                {item.title}
              </h3>
              <p className="text-sm text-gray-500 group-hover:text-gray-300 transition">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default WhyChooseUs;
