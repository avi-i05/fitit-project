import React, { useState } from 'react';
import { FaMapMarkerAlt, FaTimes } from 'react-icons/fa';

const SimpleLocationPicker = ({ onLocationSelect, initialPosition = { lat: 28.6139, lng: 77.2090 } }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState('');
  
  // Major Indian cities with coordinates
  const cities = [
    { name: 'Delhi', lat: 28.6139, lng: 77.2090 },
    { name: 'Mumbai', lat: 19.0760, lng: 72.8777 },
    { name: 'Bangalore', lat: 12.9716, lng: 77.5946 },
    { name: 'Kolkata', lat: 22.5726, lng: 88.3639 },
    { name: 'Chennai', lat: 13.0827, lng: 80.2707 },
    { name: 'Hyderabad', lat: 17.3850, lng: 78.4867 },
    { name: 'Pune', lat: 18.5204, lng: 73.8567 },
    { name: 'Jaipur', lat: 26.9124, lng: 75.7873 },
    { name: 'Lucknow', lat: 26.8467, lng: 80.9462 },
    { name: 'Ahmedabad', lat: 23.0225, lng: 72.5714 }
  ];

  const handleCitySelect = (city) => {
    setSelectedCity(city.name);
    const location = {
      type: "Point",
      coordinates: [city.lng, city.lat]
    };
    onLocationSelect(location, city.name);
    setIsOpen(false);
  };

  const handleCustomLocation = () => {
    const lat = parseFloat(document.getElementById('customLat')?.value || 28.6139);
    const lng = parseFloat(document.getElementById('customLng')?.value || 77.2090);
    
    if (isNaN(lat) || isNaN(lng)) {
      alert('Please enter valid latitude and longitude');
      return;
    }

    const location = {
      type: "Point",
      coordinates: [lng, lat]
    };
    onLocationSelect(location, `Custom (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
    setIsOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Current Selection Display */}
      {selectedCity && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Selected:</strong> {selectedCity}
          </p>
        </div>
      )}

      {/* Quick City Selection */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
        {cities.map((city, index) => (
          <button
            key={city.name}
            onClick={() => handleCitySelect(city)}
            className={`p-3 border rounded-lg text-sm font-medium transition-colors ${
              selectedCity === city.name
                ? 'bg-blue-500 text-white border-blue-500'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            {city.name}
          </button>
        ))}
      </div>

      {/* Custom Location Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="w-full p-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 font-medium"
      >
        Enter Custom Coordinates
      </button>

      {/* Custom Location Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Enter Custom Location</h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <FaTimes className="text-xl" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Latitude
                </label>
                <input
                  id="customLat"
                  type="number"
                  step="0.0001"
                  defaultValue={initialPosition.lat}
                  placeholder="28.6139"
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Longitude
                </label>
                <input
                  id="customLng"
                  type="number"
                  step="0.0001"
                  defaultValue={initialPosition.lng}
                  placeholder="77.2090"
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <button
                onClick={handleCustomLocation}
                className="w-full bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 font-medium"
              >
                Use Custom Location
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SimpleLocationPicker;
