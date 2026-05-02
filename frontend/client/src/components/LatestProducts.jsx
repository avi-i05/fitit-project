import { motion } from "framer-motion";
import ProductGrid from "./ProductGrid";
import { useState, useEffect } from "react";
import api from "../utils/api";
import { useNavigate } from "react-router-dom";

const LatestProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchLatestProducts = async () => {
      try {
        setLoading(true);
        const response = await api.get('/products/all', {
          params: {
            page: 1,
            limit: 8 // Get 8 latest products
          }
        });

        console.log('Latest products API response:', response);

        if (response.data && response.data.data && response.data.data.items) {
          setProducts(response.data.data.items);
        } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
          setProducts(response.data.data);
        } else if (response.data && Array.isArray(response.data)) {
          setProducts(response.data);
        } else {
          console.log('Unexpected response structure:', response);
          setProducts([]);
        }
      } catch (err) {
        console.error('Error fetching latest products:', err);
        setError(err.response?.data?.message || err.message || 'Failed to load products');
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchLatestProducts();
  }, []);

  return (
    <section className="bg-white/50 text-black py-8 sm:py-10 md:py-12 lg:py-16">
      <div className="max-w-full xl:max-w-screen-2xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 xl:px-12">
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          viewport={{ once: false }}
          className="relative inline-block text-xl xs:text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-light text-gray-700 after:content-[''] after:block after:w-8 xs:w-10 sm:w-12 md:w-16 lg:w-20 xl:w-24 after:h-0.5 after:bg-gray-400 after:mt-2 xs:mt-3"
        >
          Latest Products
        </motion.h2>

        <div className="mt-8 xs:mt-10 sm:mt-12 md:mt-14 lg:mt-16">
          <ProductGrid
            products={products}
            loading={loading}
            error={error}
            showAddToCart={true}
            showWishlist={true}
            cardSize="medium"
            gridCols="grid grid-cols-4"
            className="gap-4"
          />
          
          {/* View More Products Button */}
          {!loading && !error && products.length > 0 && (
            <div className="flex justify-center mt-8">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/AllProducts')}
                className="px-8 py-3 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors duration-200 shadow-md hover:shadow-lg"
              >
                View More Products
              </motion.button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default LatestProducts;
