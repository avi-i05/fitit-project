import { getProfile, logout } from "../../api/auth";
import AuthContext from "./authcontext";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";

const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      // Check if tokens exist before making API call
      const token = localStorage.getItem('accessToken');
      if (!token) {
        setIsAuthenticated(false);
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const res = await getProfile(); 

        if (res.data.success) {
          setIsAuthenticated(true);
          setUser(res.data.data.seller);
          console.log("User authenticated:", res.data.data.seller);
        } else {
          setIsAuthenticated(false);
          setUser(null);
        }
      } catch (err) {
        setIsAuthenticated(false);
        setUser(null);
        console.log("Auth check failed:", err);
        
        // Clear any stored tokens if auth fails
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const loginContext = (userData) => {
    setIsAuthenticated(true);
    setUser(userData);
    console.log("User logged in:", userData);
  };

  const logoutContext = async () => {
    try {
      // Call backend logout to clear cookies
      await logout();
      console.log("Backend logout successful");
    } catch (err) {
      console.log("Backend logout failed:", err);
      // Continue with local logout even if backend fails
    } finally {
      // Always clear local state
      setIsAuthenticated(false);
      setUser(null);
      
      // Clear any stored tokens
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      
      // Show success message
      toast.success("Logged out successfully");
      
      console.log("User logged out locally");
    }
  };

  const updateUser = (userData) => {
    setUser(prev => ({ ...prev, ...userData }));
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        loginContext,
        logoutContext,
        updateUser,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;