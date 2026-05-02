import React, { useState, useEffect } from 'react';
import { FaMapMarkerAlt, FaSpinner, FaSearchLocation, FaExclamationTriangle } from 'react-icons/fa';
import ProductCard from './ProductCard';
import locationService from '../services/locationService';

const NearbyProducts = ({ className = "" }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [locationPermission, setLocationPermission] = useState('prompt');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Check location permission on mount
  useEffect(() => {
    checkLocationPermission();
  }, []);

  // Auto-fetch products when permission is granted
  useEffect(() => {
    if (locationPermission === 'granted') {
      fetchNearbyProducts();
    }
  }, [locationPermission]);

  const checkLocationPermission = () => {
    if ('permissions' in navigator) {
      navigator.permissions.query({ name: 'geolocation' }).then((result) => {
        setLocationPermission(result.state);
        result.addEventListener('change', () => {
          setLocationPermission(result.state);
        });
      });
    } else {
      // Fallback for browsers that don't support permissions API
      setLocationPermission('prompt');
    }
  };

  const fetchNearbyProducts = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const location = await locationService.getCurrentLocation();
      setUserLocation(location);
      
      const response = await locationService.getNearbyProducts(
        location.latitude, 
        location.longitude
      );
      
      console.log('API Response:', response); // Debug log
      setProducts(response.data || []);
    } catch (err) {
      console.error('Error fetching nearby products:', err);
      setError(err.message);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleRefreshLocation = async () => {
    setIsRefreshing(true);
    await fetchNearbyProducts();
  };

  const handleRequestLocationPermission = async () => {
    try {
      await fetchNearbyProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const formatDistance = (distance) => {
    if (distance < 1) {
      return `${Math.round(distance * 1000)}m away`;
    }
    return `${distance.toFixed(1)}km away`;
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="bg-linear-to-r from-blue-50 to-indigo-50 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-500 text-white rounded-lg">
              <FaMapMarkerAlt className="text-xl" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Nearby Products</h2>
              <p className="text-gray-600 text-sm">
                Products from sellers near your location
              </p>
            </div>
          </div>
          
          {userLocation && (
            <button
              onClick={handleRefreshLocation}
              disabled={isRefreshing}
              className="p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              title="Refresh location"
            >
              <FaSearchLocation className={`text-gray-600 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>
          )}
        </div>

        {/* Location Status */}
        {userLocation && (
          <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
            <FaMapMarkerAlt className="text-green-500" />
            <span>
              Location: {locationService.formatCoordinates(userLocation.latitude, userLocation.longitude).latitude}, 
              {locationService.formatCoordinates(userLocation.latitude, userLocation.longitude).longitude}
            </span>
            <span className="text-gray-400">•</span>
            <span>Accuracy: ±{Math.round(userLocation.accuracy)}m</span>
          </div>
        )}
      </div>

      {/* Permission Request */}
      {locationPermission === 'prompt' && !userLocation && !loading && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 text-center">
          <FaMapMarkerAlt className="text-4xl text-blue-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Enable Location Access
          </h3>
          <p className="text-gray-600 mb-4">
            Allow location access to see products from sellers near you
          </p>
          <button
            onClick={handleRequestLocationPermission}
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
          >
            Enable Location
          </button>
        </div>
      )}

      {/* Permission Denied */}
      {locationPermission === 'denied' && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
          <div className="flex items-start gap-3">
            <FaExclamationTriangle className="text-red-500 text-xl mt-1" />
            <div>
              <h3 className="text-lg font-semibold text-red-900 mb-2">
                Location Access Denied
              </h3>
              <p className="text-red-700 text-sm mb-3">
                To see nearby products, please enable location access in your browser settings.
              </p>
              <p className="text-red-600 text-xs">
                Look for location icon in your browser's address bar and click to allow.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-12">
          <FaSpinner className="text-4xl text-blue-500 animate-spin mb-4" />
          <p className="text-gray-600">Finding products near you...</p>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
          <div className="flex items-start gap-3">
            <FaExclamationTriangle className="text-red-500 text-xl mt-1" />
            <div>
              <h3 className="text-lg font-semibold text-red-900 mb-2">
                Location Error
              </h3>
              <p className="text-red-700 text-sm">{error}</p>
              <button
                onClick={handleRequestLocationPermission}
                className="mt-3 text-red-600 hover:text-red-700 text-sm font-medium"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Products Grid */}
      {!loading && !error && userLocation && (
        <>
          {products.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-gray-600">
                  Found {products.length} products from nearby sellers
                </p>
                <span className="text-sm text-gray-500">
                  Within 7km radius
                </span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {products.map((product) => (
                  <div key={product._id} className="relative">
                    <ProductCard 
                      product={product}
                      userLocation={`${userLocation.latitude}, ${userLocation.longitude}`}
                      className="h-full"
                    />
                    {/* Distance Badge */}
                    {product.seller?.distance && (
                      <div className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full z-10">
                        {formatDistance(product.seller.distance / 1000)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <FaMapMarkerAlt className="text-5xl text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No Nearby Products Found
              </h3>
              <p className="text-gray-600">
                There are no products from sellers within 7km of your location.
              </p>
              <p className="text-gray-500 text-sm mt-2">
                Try expanding your search area or check back later.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default NearbyProducts;
