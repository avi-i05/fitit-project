// Utility functions for geolocation and distance calculations

export const getCurrentPosition = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        });
      },
      (error) => {
        reject(error);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000
      }
    );
  });
};

export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export const toRadians = (degrees) => {
  return degrees * (Math.PI / 180);
};

export const formatCoordinates = (latitude, longitude) => {
  return {
    latitude: parseFloat(latitude).toFixed(6),
    longitude: parseFloat(longitude).toFixed(6)
  };
};

// Sample coordinates for major Indian cities (for testing)
export const SAMPLE_LOCATIONS = {
  delhi: { latitude: 28.6139, longitude: 77.2090 },
  mumbai: { latitude: 19.0760, longitude: 72.8777 },
  bangalore: { latitude: 12.9716, longitude: 77.5946 },
  kolkata: { latitude: 22.5726, longitude: 88.3639 },
  chennai: { latitude: 13.0827, longitude: 80.2707 },
  hyderabad: { latitude: 17.3850, longitude: 78.4867 },
  pune: { latitude: 18.5204, longitude: 73.8567 },
  jaipur: { latitude: 26.9124, longitude: 75.7873 },
  lucknow: { latitude: 26.8467, longitude: 80.9462 },
  ahmedabad: { latitude: 23.0225, longitude: 72.5714 }
};

export const getCityCoordinates = (cityName) => {
  const city = cityName.toLowerCase();
  return SAMPLE_LOCATIONS[city] || null;
};
