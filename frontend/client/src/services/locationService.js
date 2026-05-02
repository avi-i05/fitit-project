import api from '../utils/api.js';

class LocationService {
  // Get user's current location
  getCurrentLocation() {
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
          switch (error.code) {
            case error.PERMISSION_DENIED:
              reject(new Error('Location permission denied by user'));
              break;
            case error.POSITION_UNAVAILABLE:
              reject(new Error('Location information unavailable'));
              break;
            case error.TIMEOUT:
              reject(new Error('Location request timed out'));
              break;
            default:
              reject(new Error('Unknown location error'));
              break;
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        }
      );
    });
  }

  // Watch user's location for real-time updates
  watchLocation(callback, errorCallback) {
    if (!navigator.geolocation) {
      errorCallback(new Error('Geolocation is not supported by this browser'));
      return null;
    }

    const watchId = navigator.geolocation.watchPosition(
      callback,
      errorCallback,
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000 // 1 minute
      }
    );

    return watchId;
  }

  // Stop watching location
  clearWatch(watchId) {
    if (watchId && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchId);
    }
  }

  // Get nearby products based on coordinates
  async getNearbyProducts(latitude, longitude, options = {}) {
    try {
      const params = {
        latitude: latitude.toString(),
        longitude: longitude.toString(),
        ...options
      };

      const response = await api.get('/products/nearby', { params });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch nearby products: ${error.message}`);
    }
  }

  // Get nearby products with automatic location detection
  async getNearbyProductsWithAutoLocation(options = {}) {
    try {
      const location = await this.getCurrentLocation();
      return await this.getNearbyProducts(location.latitude, location.longitude, options);
    } catch (error) {
      throw new Error(`Unable to get location or nearby products: ${error.message}`);
    }
  }

  // Calculate distance between two points (in kilometers)
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  // Convert degrees to radians
  toRadians(degrees) {
    return degrees * (Math.PI / 180);
  }

  // Format coordinates for display
  formatCoordinates(latitude, longitude) {
    return {
      latitude: parseFloat(latitude).toFixed(6),
      longitude: parseFloat(longitude).toFixed(6)
    };
  }

  // Get address from coordinates (reverse geocoding)
  async getAddressFromCoordinates(latitude, longitude) {
    try {
      // Using OpenStreetMap Nominatim API (free)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
        {
          headers: {
            'User-Agent': 'YourAppName/1.0' // Replace with your app name
          }
        }
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch address');
      }
      
      const data = await response.json();
      return {
        display_name: data.display_name,
        address: data.address,
        city: data.address?.city || data.address?.town || data.address?.village,
        state: data.address?.state,
        postalCode: data.address?.postcode,
        country: data.address?.country
      };
    } catch (error) {
      console.error('Error getting address from coordinates:', error);
      return null;
    }
  }
}

export default new LocationService();
