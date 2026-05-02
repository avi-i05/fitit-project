import { useNavigate, Outlet } from "react-router-dom";
import { useContext, useEffect } from "react";
import AuthContext from "../context/Auth/authcontext";
import PageLoader from "../components/PageLoader";
import { connectSocket, disconnectSocket } from "../socket/socket";

const ProtectedRoute = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading, user } = useContext(AuthContext);

  // Socket connection management
  useEffect(() => {
    if (!loading && isAuthenticated && user?._id) {
      console.log('=== PROTECTED ROUTE SOCKET CONNECTION ===');
      console.log('User authenticated, connecting socket for seller:', user._id);
      connectSocket(user._id);
    }

    return () => {
      // Don't disconnect socket here as it should persist across navigation
      // Only disconnect when user logs out
    };
  }, [isAuthenticated, loading, user?._id]);

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      console.log('User not authenticated, disconnecting socket');
      disconnectSocket();
      navigate("/login");
    }
  }, [isAuthenticated, loading, navigate]);

  if (loading) return <PageLoader message="Checking authentication..." />;

  if (!isAuthenticated) {
    return null; // Return null while redirecting
  }

  return <Outlet />;
};

export default ProtectedRoute;
