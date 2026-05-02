import { createContext, useContext, useEffect, useState } from "react";
import api from "../utils/api";
import axios from "axios";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // 🔹 Login
  const login = async (data) => {
    const res = await api.post("/consumers/login", data);
    localStorage.setItem("token", res.data.data.token);
    localStorage.setItem("user", JSON.stringify(res.data.data.user));
    setUser(res.data.data.user);
  };

  // 🔹 Register
  const register = async (data) => {
    try {
      console.log ("Sending Data:", data);
      const res= await axios.post(
        "http://localhost:3000/api/v1/consumers/register",
        data
      )
      return res.data;
    } catch (error) {
      console.log("Backend Error", error.response?.data)
      throw error;
    }
    
  };

  // 🔹 Logout
  const logout = async () => {
    await api.post("/consumers/logout");
    setUser(null);
  };

  // 🔹 Persistent login (important)
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get("/consumers/me");
        setUser(res.data.data);
      } catch (err) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);