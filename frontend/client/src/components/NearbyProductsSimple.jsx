import React, { useState, useEffect, useContext } from 'react';
import { FaMapMarkerAlt, FaSpinner, FaTimes } from 'react-icons/fa';
import { motion } from 'framer-motion';
import api from '../utils/api';
import LocationPicker from './LocationPicker';
import { useLocation } from '../context/LocationContext';
import { usePagination } from '../context/PaginationContext';

// Try different import approaches
import ProductCard from './ProductCard.jsx';

const NearbyProductsSimple = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showMapPicker, setShowMapPicker] = useState(false);
  
  // Use location context
  const { 
    selectedLocation, 
    userAddress, 
    locationStatus, 
    updateLocation, 
    clearLocation,
    setLocationStatus 
  } = useLocation();
  
  // Use pagination context
  const {
    currentPage,
    productsPerPage,
    totalProducts,
    totalPages,
    products,
    updatePagination,
    goToPage,
    nextPage,
    prevPage,
    resetPagination,
    setProducts,
    setTotalProducts,
    setTotalPages,
    setCurrentPage
  } = usePagination();

  useEffect(() => {
    // Auto-fetch products if location is already available from context
    if (selectedLocation) {
      console.log('Using saved location:', selectedLocation);
      testWithSelectedLocation();
    } else {
      console.log('No saved location, waiting for user to select');
      setLocationStatus('Please select a location to find nearby products');
    }
  }, []);

  // Effect to fetch products when location changes from context
  useEffect(() => {
    if (selectedLocation && !loading) {
      console.log('Location changed in context, fetching products:', selectedLocation);
      testWithSelectedLocation();
    }
  }, [selectedLocation]); // Only depend on selectedLocation

  const testWithDelhi = async () => {
    setLoading(true);
    setError('');
    setLocationStatus('Testing with Delhi coordinates...');
    
    try {
      console.log('Testing API with Delhi coordinates...');
      
      const response = await api.get('/products/nearby', {
        params: {
          latitude: '28.6139',
          longitude: '77.2090'
        }
      });

      console.log('Full API Response:', response);
      console.log('Response data:', response.data);
      
      if (response.data && response.data.data) {
        setProducts(response.data.data);
        setLocationStatus(`Found ${response.data.data.length} products`);
      } else if (response.data) {
        setProducts(response.data);
        setLocationStatus(`Found ${response.data.length} products`);
      } else {
        setProducts([]);
        setLocationStatus('No products found');
      }
    } catch (err) {
      console.error('API Error:', err);
      setError(err.response?.data?.message || err.message || 'Unknown error');
      setLocationStatus('Error occurred');
    } finally {
      setLoading(false);
    }
  };

  const fetchProductsForLocation = async (latitude, longitude) => {
    setLoading(true);
    setError('');
    setLocationStatus('Fetching products for selected location...');
    goToPage(1); // Reset to first page for new search
    
    try {
      const response = await api.get('/products/nearby', {
        params: {
          latitude: latitude.toString(),
          longitude: longitude.toString(),
          page: currentPage,
          limit: productsPerPage
        }
      });

      console.log('Products API response for selected location:', response);

      if (response.data && response.data.data) {
        setProducts(response.data.data);
        setTotalProducts(response.data.data.length);
        setTotalPages(1);
        setLocationStatus(`Found ${response.data.data.length} products near selected location`);
      } else if (response.data && Array.isArray(response.data)) {
        setProducts(response.data);
        setTotalProducts(response.data.length);
        setTotalPages(1);
        setLocationStatus(`Found ${response.data.length} products near selected location`);
      } else {
        setProducts([]);
        setTotalProducts(0);
        setTotalPages(0);
        setLocationStatus('No products found near selected location');
      }
    } catch (err) {
      console.error('Error fetching products for location:', err);
      setError(err.response?.data?.message || err.message || 'Failed to fetch products');
      setProducts([]);
      setTotalProducts(0);
      setTotalPages(0);
      setLocationStatus('Error fetching products');
    } finally {
      setLoading(false);
    }
  };

  const testWithCurrentLocation = async () => {
    setLoading(true);
    setError('');
    setLocationStatus('Getting your location...');
    goToPage(1); // Reset to first page for new search
    
    try {
      if (!navigator.geolocation) {
        throw new Error('Geolocation not supported');
      }

      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject);
      });

      const { latitude, longitude } = position.coords;
      const locationData = {
        coordinates: [longitude, latitude],
        type: "Point"
      };
      
      // Update location using context
      updateLocation(locationData, '');
      setLocationStatus(`Your location: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);

      const response = await api.get('/products/nearby', {
        params: {
          latitude: latitude.toString(),
          longitude: longitude.toString(),
          page: 1,
          limit: productsPerPage
        }
      });

      console.log('API Response with current location:', response);
      
      if (response.data && response.data.data && response.data.data.data) {
        // New nested structure: response.data.data.data contains the products array
        setProducts(response.data.data.data);
        setTotalProducts(response.data.data.total || response.data.data.data.length);
        setTotalPages(response.data.data.totalPages || 1);
        setLocationStatus(`Found ${response.data.data.data.length} products near you`);
      } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
        // Handle case where data is directly in response.data.data
        setProducts(response.data.data);
        setTotalProducts(response.data.data.length);
        setTotalPages(response.data.data.totalPages || 1);
        setLocationStatus(`Found ${response.data.data.length} products near you`);
      } else {
        console.log('Unexpected response structure:', response);
        setProducts([]);
        setTotalProducts(0);
        setTotalPages(0);
        setLocationStatus('No products found near you');
      }
    } catch (err) {
      console.error('Error with current location:', err);
      setError(err.response?.data?.message || err.message || 'Unknown error');
      setLocationStatus('Error getting location or products');
    } finally {
      setLoading(false);
    }
  };

  const testWithSelectedLocation = async () => {
    if (!selectedLocation) {
      setError('Please select a location first');
      return;
    }

    setLoading(true);
    setError('');
    setLocationStatus('Searching at selected location...');
    goToPage(1); // Reset to first page for new search
    
    try {
      const { coordinates } = selectedLocation;
      const latitude = coordinates[1];
      const longitude = coordinates[0];

      const response = await api.get('/products/nearby', {
        params: {
          latitude: latitude.toString(),
          longitude: longitude.toString(),
          page: 1,
          limit: productsPerPage
        }
      });

      console.log('API Response with selected location:', response);
      
      if (response.data && response.data.data && response.data.data.data) {
        // New nested structure: response.data.data.data contains the products array
        setProducts(response.data.data.data);
        setTotalProducts(response.data.data.total || response.data.data.data.length);
        setTotalPages(response.data.data.totalPages || 1);
        setLocationStatus(`Found ${response.data.data.data.length} products at selected location`);
      } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
        // Handle case where data is directly in response.data.data
        setProducts(response.data.data);
        setTotalProducts(response.data.data.length);
        setTotalPages(1);
        setLocationStatus(`Found ${response.data.data.length} products at selected location`);
      } else if (response.data && Array.isArray(response.data)) {
        // Handle direct array response (fallback)
        setProducts(response.data);
        setTotalProducts(response.data.length);
        setTotalPages(1);
        setLocationStatus(`Found ${response.data.length} products at selected location`);
      } else {
        console.log('Unexpected response structure:', response);
        setProducts([]);
        setTotalProducts(0);
        setTotalPages(0);
        setLocationStatus('No products found at selected location');
      }
    } catch (err) {
      console.error('Error with selected location:', err);
      setError(err.response?.data?.message || err.message || 'Unknown error');
      setLocationStatus('Error searching at selected location');
    } finally {
      setLoading(false);
    }
  };

  const fetchPageProducts = async (page = 1) => {
    if (!selectedLocation) {
      setError('Please select a location first');
      return;
    }
    
    console.log(`Fetching page ${page} products...`);
    setLoading(true);
    try {
      const { coordinates } = selectedLocation;
      const latitude = coordinates[1];
      const longitude = coordinates[0];

      const response = await api.get('/products/nearby', {
        params: {
          latitude: latitude.toString(),
          longitude: longitude.toString(),
          page: page,
          limit: productsPerPage
        }
      });

      console.log('API Response for page:', response);
      
      if (response.data && response.data.data && response.data.data.data) {
        // New nested structure: response.data.data.data contains the products array
        setProducts(response.data.data.data);
        setTotalProducts(response.data.data.total || response.data.data.data.length);
        setTotalPages(response.data.data.totalPages || 1);
      } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
        // Handle case where data is directly in response.data.data
        setProducts(response.data.data);
        setTotalProducts(response.data.data.length);
        setTotalPages(response.data.data.totalPages || 1);
      } else if (response.data && Array.isArray(response.data)) {
        // Handle direct array response (fallback)
        setProducts(response.data);
        setTotalProducts(response.data.length);
        setTotalPages(1);
      } else {
        console.log('Unexpected response structure:', response);
        setProducts([]);
        setTotalProducts(0);
        setTotalPages(0);
      }
      
      setLoading(false);
    } catch (err) {
      console.error('Error fetching page products:', err);
      setLoading(false);
    }
  };

  const handlePageChange = (page) => {
    goToPage(page);
    fetchPageProducts(page);
  };

  // Calculate pagination
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;

  const handleLocationSelect = (location, address) => {
    console.log('Location selected:', location, address);
    setShowMapPicker(false);
    // Reset to first page when new location is selected
    goToPage(1);
    
    // Update location using context (this automatically saves to localStorage)
    updateLocation(location, address);
    
    // Update status
    if (address) {
      setLocationStatus(`Selected: ${address}`);
    } else {
      setLocationStatus(`Selected: ${location.coordinates[1].toFixed(4)}, ${location.coordinates[0].toFixed(4)}`);
    }
    
    // Fetch products for new location
    fetchPageProducts(1);
  };

  const saveLocationToStorage = (location, address) => {
    localStorage.setItem('userLocation', JSON.stringify(location));
    localStorage.setItem('userAddress', address || '');
  };

  return (
  <section className="bg-white text-black min-h-screen">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">

    {/* HEADER */}
    <div className="text-center mb-12">
      <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
        Find Products Near You
      </h1>
      <p className="text-gray-500 mt-2">
        Discover the best items around your location
      </p>
    </div>

    {/* LOCATION CARD */}
    <div className="bg-white border border-gray-200 rounded-3xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 max-w-xl mx-auto">

      {/* STATUS */}
      <div className="flex items-center justify-center mb-6">
        <div className={`w-3 h-3 rounded-full ${
          selectedLocation 
            ? 'bg-green-500 shadow-green-300 shadow-md' 
            : 'bg-gray-300'
        }`} />
        <span className="ml-3 text-sm text-gray-600 font-medium">
          {selectedLocation ? 'Location Ready' : 'Select Location'}
        </span>
      </div>

      {/* BUTTONS */}
      <div className="grid gap-4">

        {/* PRIMARY BUTTON */}
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          onClick={testWithCurrentLocation}
          disabled={loading}
          className="bg-black text-white px-6 py-4 rounded-2xl font-semibold hover:bg-gray-900 transition-all shadow-md hover:shadow-lg"
        >
          <div className="flex items-center justify-center gap-3">
            <FaMapMarkerAlt />
            Use My Location
          </div>
        </motion.button>

        {/* SECONDARY BUTTON */}
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setShowMapPicker(!showMapPicker)}
          disabled={loading}
          className="border border-gray-300 px-6 py-4 rounded-2xl font-semibold hover:bg-gray-100 transition-all"
        >
          <div className="flex items-center justify-center gap-3">
            <FaMapMarkerAlt className="text-red-500" />
            Choose on Map
          </div>
        </motion.button>

      </div>
    </div>

    {/* PRODUCTS */}
    {products.length > 0 && (
      <div className="mt-16">

        <h2 className="text-2xl font-bold text-center mb-10 flex justify-center items-center gap-2">
          <FaMapMarkerAlt className="text-red-500" />
          Products Near You
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">

          {products.map((product, index) => (
            <motion.div
              key={index}
              whileHover={{ y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm hover:shadow-xl transition-all duration-300 hover:border-red-400">

                <ProductCard
                  product={product}
                  size="medium"
                  userLocation={userAddress}
                />

                {product.seller?.distance?.distance && (
                  <div className="mt-3 text-center text-gray-500 text-sm flex justify-center gap-1">
                    <FaMapMarkerAlt className="text-red-400" />
                    {(product.seller.distance.distance / 1000).toFixed(1)} km away
                  </div>
                )}

              </div>
            </motion.div>
          ))}

        </div>
      </div>
    )}

    {/* PAGINATION */}
    {!loading && products.length > 0 && totalPages > 1 && (
      <div className="flex items-center justify-center gap-2 mt-8">
        {/* Previous Button */}
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1 || loading}
          className="px-4 py-2 bg-white border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Previous
        </button>

        {/* Page Numbers */}
        <div className="flex items-center gap-1">
          {Array.from({ length: totalPages }, (_, index) => {
            const pageNumber = index + 1;
            const isActive = pageNumber === currentPage;
            const isNearCurrent = Math.abs(pageNumber - currentPage) <= 2;
            const isFirstOrLast = pageNumber === 1 || pageNumber === totalPages;

            if (isNearCurrent || isFirstOrLast) {
              return (
                <button
                  key={pageNumber}
                  onClick={() => handlePageChange(pageNumber)}
                  disabled={loading}
                  className={`w-10 h-10 rounded-lg font-medium transition-colors ${
                    isActive
                      ? 'bg-red-500 text-white'
                      : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {pageNumber}
                </button>
              );
            } else if (pageNumber === currentPage - 3 || pageNumber === currentPage + 3) {
              return <span key={pageNumber} className="px-2 text-gray-400">...</span>;
            }
            return null;
          })}
        </div>

        {/* Next Button */}
        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages || loading}
          className="px-4 py-2 bg-white border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Next
        </button>
      </div>
    )}

    {/* Results Info */}
    {!loading && products.length > 0 && (
      <div className="text-center mt-4 text-sm text-gray-500">
        Showing {indexOfFirstProduct + 1}-{Math.min(indexOfLastProduct, totalProducts)} of {totalProducts} products
      </div>
    )}

    {/* EMPTY STATE */}
    {!loading && products.length === 0 && (
      <div className="text-center py-20">

        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <FaMapMarkerAlt className="text-gray-400 text-3xl" />
        </div>

        <h3 className="text-2xl font-bold mb-3">
          No Products Found
        </h3>

        <p className="text-gray-500 mb-8">
          Try selecting a different location
        </p>

        <button
          onClick={() => setShowMapPicker(true)}
          className="bg-red-500 text-white px-8 py-3 rounded-full font-semibold hover:bg-red-600 transition shadow-md hover:shadow-lg"
        >
          Select Location
        </button>
      </div>
    )}

    {/* LOADING */}
    {loading && (
      <div className="text-center py-20">
        <FaSpinner className="text-5xl text-red-500 animate-spin mb-4" />
        <p className="text-xl font-semibold">Searching products...</p>
        <p className="text-gray-500">Please wait a moment</p>
      </div>
    )}

    {/* MAP PICKER MODAL */}
    {showMapPicker && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold">Select Location on Map</h3>
            <button
              onClick={() => setShowMapPicker(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              <FaTimes className="text-xl" />
            </button>
          </div>
          
          <LocationPicker
            onLocationSelect={(location) => {
              console.log('Selected location:', location);
              updateLocation({
                selectedLocation: location,
                userAddress: `Lat: ${location.lat}, Lng: ${location.lng}`
              });
              setShowMapPicker(false);
              // Fetch products for the selected location
              fetchProductsForLocation(location.lat, location.lng);
            }}
            onClose={() => setShowMapPicker(false)}
          />
        </div>
      </div>
    )}

  </div>
</section>
  );
};

export default NearbyProductsSimple;

