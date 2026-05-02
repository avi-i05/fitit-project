import React, { createContext, useContext, useState, useEffect } from 'react';

const LocationContext = createContext();

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};

export const LocationProvider = ({ children }) => {
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [userAddress, setUserAddress] = useState('');
  const [locationStatus, setLocationStatus] = useState('Select a location to search');

  // Load location from localStorage on mount
  useEffect(() => {
    const savedLocation = localStorage.getItem('userLocation');
    const savedAddress = localStorage.getItem('userAddress');
    
    if (savedLocation) {
      try {
        const location = JSON.parse(savedLocation);
        setSelectedLocation(location);
        setUserAddress(savedAddress || '');
        setLocationStatus('Location loaded from saved data');
      } catch (error) {
        console.error('Error parsing saved location:', error);
        localStorage.removeItem('userLocation');
        localStorage.removeItem('userAddress');
      }
    }
  }, []);

  // Save location to localStorage whenever it changes
  const updateLocation = (location, address = '') => {
    setSelectedLocation(location);
    setUserAddress(address);
    setLocationStatus('Location updated');
    
    // Save to localStorage
    localStorage.setItem('userLocation', JSON.stringify(location));
    localStorage.setItem('userAddress', address);
  };

  // Clear location
  const clearLocation = () => {
    setSelectedLocation(null);
    setUserAddress('');
    setLocationStatus('Select a location to search');
    
    // Clear from localStorage
    localStorage.removeItem('userLocation');
    localStorage.removeItem('userAddress');
  };

  const value = {
    selectedLocation,
    userAddress,
    locationStatus,
    updateLocation,
    clearLocation,
    setLocationStatus
  };

  return (
    <LocationContext.Provider value={value}>
      {children}
    </LocationContext.Provider>
  );
};

export default LocationContext;
