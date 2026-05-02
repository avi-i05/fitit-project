import React, { useState } from 'react';
import { FaMapMarkerAlt, FaSpinner } from 'react-icons/fa';
import locationService from '../services/locationService';
import { SAMPLE_LOCATIONS } from '../utils/geolocation';
import api from '../utils/api';

const LocationTest = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [selectedCity, setSelectedCity] = useState('delhi');

  const testNearbyProducts = async (latitude, longitude) => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      console.log('Testing nearby products with coordinates:', latitude, longitude);
      
      // Direct API call for testing
      const response = await api.get('/products/nearby', {
        params: {
          latitude: latitude.toString(),
          longitude: longitude.toString()
        }
      });

      console.log('API Response:', response.data);
      setResult(response.data);
    } catch (err) {
      console.error('API Error:', err);
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  const testWithCurrentLocation = async () => {
    try {
      const location = await locationService.getCurrentLocation();
      await testNearbyProducts(location.latitude, location.longitude);
    } catch (err) {
      setError(err.message);
    }
  };

  const testWithSelectedCity = () => {
    const cityLocation = SAMPLE_LOCATIONS[selectedCity];
    if (cityLocation) {
      testNearbyProducts(cityLocation.latitude, cityLocation.longitude);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <FaMapMarkerAlt className="text-blue-500" />
          Nearby Products API Test
        </h2>

        {/* Test Controls */}
        <div className="space-y-4">
          {/* Current Location Test */}
          <div className="border rounded-lg p-4">
            <h3 className="font-semibold mb-2">Test with Current Location</h3>
            <button
              onClick={testWithCurrentLocation}
              disabled={loading}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50 flex items-center gap-2"
            >
              {loading && <FaSpinner className="animate-spin" />}
              Use My Current Location
            </button>
          </div>

          {/* City Selection Test */}
          <div className="border rounded-lg p-4">
            <h3 className="font-semibold mb-2">Test with Sample Cities</h3>
            <div className="flex gap-2">
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="border rounded px-3 py-2 flex-1"
              >
                {Object.keys(SAMPLE_LOCATIONS).map(city => (
                  <option key={city} value={city}>
                    {city.charAt(0).toUpperCase() + city.slice(1)}
                  </option>
                ))}
              </select>
              <button
                onClick={testWithSelectedCity}
                disabled={loading}
                className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:opacity-50 flex items-center gap-2"
              >
                {loading && <FaSpinner className="animate-spin" />}
                Test Location
              </button>
            </div>
            {selectedCity && SAMPLE_LOCATIONS[selectedCity] && (
              <div className="mt-2 text-sm text-gray-600">
                Coordinates: {SAMPLE_LOCATIONS[selectedCity].latitude.toFixed(4)}, {SAMPLE_LOCATIONS[selectedCity].longitude.toFixed(4)}
              </div>
            )}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-8">
            <FaSpinner className="text-4xl text-blue-500 animate-spin" />
            <span className="ml-3">Fetching nearby products...</span>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <h3 className="font-semibold text-red-800 mb-2">Error</h3>
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h3 className="font-semibold text-green-800 mb-2">Success!</h3>
            <div className="space-y-2">
              <p><strong>Message:</strong> {result.message}</p>
              <p><strong>Products Found:</strong> {result.data?.length || 0}</p>
              
              {result.data && result.data.length > 0 && (
                <div className="mt-4">
                  <h4 className="font-semibold mb-2">Products:</h4>
                  <div className="space-y-2">
                    {result.data.map((product, index) => (
                      <div key={product._id || index} className="bg-white p-3 rounded border">
                        <p><strong>Name:</strong> {product.productName}</p>
                        <p><strong>Seller Distance:</strong> {product.seller?.distance ? `${(product.seller.distance / 1000).toFixed(2)} km` : 'N/A'}</p>
                        <p><strong>Variants:</strong> {product.variants?.length || 0}</p>
                        {product.variants && product.variants.length > 0 && (
                          <p><strong>Price Range:</strong> ₹{Math.min(...product.variants.map(v => v.price))} - ₹{Math.max(...product.variants.map(v => v.price))}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* API Info */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold mb-2">API Information</h3>
          <div className="text-sm text-gray-600 space-y-1">
            <p><strong>Endpoint:</strong> GET /api/v1/products/nearby</p>
            <p><strong>Parameters:</strong> latitude, longitude</p>
            <p><strong>Search Radius:</strong> 7km (configured in backend)</p>
            <p><strong>Method:</strong> Uses MongoDB $geoNear with 2dsphere index</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationTest;
