import { useState, useEffect } from "react";
import AuthContext from "./AuthContext";
import API from "../../services/api";
import { connectSocket, disconnectSocket } from "../../socket/socket";

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  const checkAuth = async () => {
    try {
      const response = await API.get("/me");
      if (response.data.success) {
        setUser(response.data.data);
        setIsAuthenticated(true);
        // Connect socket when authenticated
        connectSocket(response.data.data._id);
      }
    } catch (error) {
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await API.post("/login", { email, password });
      if (response.data.success) {
        setUser(response.data.data);
        setIsAuthenticated(true);
        // Connect socket after login
        connectSocket(response.data.data._id);
        return { success: true, message: response.data.message };
      }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || "Login failed" 
      };
    }
  };

  const register = async (formData) => {
    try {
      const response = await API.post("/register", formData);
      if (response.data.success) {
        return { success: true, message: response.data.message };
      }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || "Registration failed" 
      };
    }
  };

  const logout = async () => {
    try {
      await API.post("/logout");
      setUser(null);
      setIsAuthenticated(false);
      // Disconnect socket on logout
      disconnectSocket();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const updateUser = (userData) => {
    setUser(userData);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;