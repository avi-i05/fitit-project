import { Link } from "react-router-dom";
import menImg from "../assets/categories/men.jpeg"
import womenImg from "../assets/categories/women.jpeg";
import kidsImg from "../assets/categories/kids.jpeg";
import accImg from "../assets/categories/accessories.jpeg";
import { motion } from "framer-motion";
import { TypeAnimation } from "react-type-animation";

const Categories = () => {
  const categories = [
    { name: "Men", path: "/men", img: menImg },
    { name: "Women", path: "/women", img: womenImg },
    { name: "Kids", path: "/kids", img: kidsImg },
    { name: "Accessories", path: "/accessories", img: accImg },
  ];

  return (
    <section className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-6">

        <motion.h2
         initial={{opacity: 0, y:30}}
        whileInView={{opacity:1, y:0}}
        transition={{duration:0.8, ease:"easeOut"}}
        viewport={{once:false}}
         className="relative inline-block text-5xl font-light text-gray-700 after:content-[''] after:block after:w-24 after:h[]2px] after:bf-gray-400 after:mt-3">
          Shop by Categories
        
        
</motion.h2>
        <motion.div 
         initial={{opacity: 0, y:30}}
        whileInView={{opacity:2, y:0}}
        transition={{duration:0.8, ease:"easeOut"}}
        viewport={{once:false}}
        className="grid grid-cols-2  sm:grid-cols-2 md:grid-cols-4 gap-6 mt-10">
          {categories.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className="group  relative  h-48 rounded-lg overflow-hidden shadow hover:shadow-lg transition"
            >
              {/* Image */}
              <img
                src={item.img}
                alt={item.name}
                className="w-full h-full object-contain group-hover:scale-110 transition duration-300"
              />
              
            

              {/* Overlay */}
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <h3 className="text-white text-xl font-semibold">
                  {item.name}
                </h3>
              </div>
            </Link>
          ))}
        </motion.div>

      </div>
    </section>
  );
};

export default Categories;
