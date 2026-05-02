import { useContext } from 'react';
import AuthContext from '../context/Auth/authcontext';

// Custom hook for authentication
export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
};

// Hook for checking if user is authenticated
export const useIsAuthenticated = () => {
  const { isAuthenticated, loading } = useAuth();
  return { isAuthenticated, loading };
};

// Hook for getting current user
export const useUser = () => {
  const { user, loading } = useAuth();
  return { user, loading };
};
