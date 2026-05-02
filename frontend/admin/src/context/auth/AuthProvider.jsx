import AuthContext  from "./AuthContext";
import { useState, useEffect } from "react";

const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            console.log("AuthProvider: Checking authentication...");
            const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
            console.log("AuthProvider: API URL:", `${apiUrl}/api/v1/admin/me`);
            console.log("AuthProvider: VITE_API_URL from env:", import.meta.env.VITE_API_URL);
            
            try {
                const res = await fetch(`${apiUrl}/api/v1/admin/me`, {
                    method: "GET",
                    credentials: "include", 
                });
                console.log("AuthProvider: Response status:", res.status);
                const data = await res.json();
                console.log("AuthProvider: Response data:", data);
                
                if (res.ok && data.success) {
                    console.log("AuthProvider: Authentication successful, user:", data.data);
                    setIsAuthenticated(true);
                    setUser(data.data);
                } else {
                    console.log("AuthProvider: Authentication failed");
                    setIsAuthenticated(false);
                    setUser(null);
                }
            } catch (err) {
                console.log("AuthProvider: Authentication error:", err);
                setIsAuthenticated(false);
                setUser(null);
            } finally{
                setLoading(false);
            }
        };
        checkAuth();
    }, []);

    const login = (userData) => {
        setIsAuthenticated(true);
        setUser(userData);
    }

    const logout = () => {
        setIsAuthenticated(false);
        setUser(null);
    }


    return (
        <AuthContext.Provider value={{isAuthenticated, user, login, logout, loading}}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthProvider;