import { useState, useEffect } from "react";
import { FaShoppingCart, FaBars, FaTimes, FaMapMarkerAlt } from "react-icons/fa";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const Navbar = () => {
  const {user, logout}= useAuth();
  const { totalItems } = useCart();
  const [active, setActive] = useState("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Update active state based on current route
  useEffect(() => {
    const path = location.pathname;
    if (path === "/") setActive("home");
    else if (path === "/AllProducts") setActive("products");
    else if (path === "/nearby-products") setActive("nearby");
    else if (path === "/orders") setActive("orders");
    else setActive("home");
  }, [location.pathname]);

  const linkClass = (name) =>
    `cursor-pointer px-4 py-2 rounded-md transition ${
      active === name
        ? "bg-white text-black"
        : "text-white hover:bg-white/20"
    }`;
    
  return (
    <nav className="bg-black/85 px-4 sm:px-6 lg:px-8 py-4 shadow-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo and Brand */}
        <div className="flex items-center gap-3">
          <img className="w-10 h-10 sm:w-12 sm:h-12 object-cover rounded-full cursor-pointer hover:scale-110 transition-transform duration-300" src="/favicon.ico.jpg" alt="" />
          <div className="flex flex-col leading-tight">
            <h1 className="text-white text-xl sm:text-2xl font-bold">FIT.IT</h1>
            <p className="text-xs sm:text-sm text-white font-bold">Fast Fashion, Faster Delivery</p>
            {user && (
              <h3 className="text-white text-sm sm:text-base font-semibold tracking-wide hidden sm:block">Welcome,<span className="text-yellow-400"> {user.displayName}</span></h3>
            )}
          </div>
        </div>

        {/* Desktop Navigation */}
        <ul className="hidden lg:flex gap-6">
          <li className={linkClass("home")}>
            <Link to="/" onClick={() => setActive("home")}>
              Home
            </Link>
          </li>
          <li className={linkClass("products")}>
            <Link to="/AllProducts" onClick={() => setActive("products")}>
              Products
            </Link>
          </li>
          <li className={linkClass("nearby")}>
            <Link to="/nearby-products" onClick={() => setActive("nearby")}>
              <span className="flex items-center gap-2">
                <FaMapMarkerAlt className="text-sm" />
                Nearby
              </span>
            </Link>
          </li>
          <li className={linkClass("orders")}>
            <Link to="/orders" onClick={() => setActive("orders")}>
              Orders
            </Link>
          </li>
          <li className={linkClass("/about")}>
            <Link to ="/about" onClick={() => setActive("/about")}>
              About
            </Link>
          </li>
        </ul>

        {/* Desktop Actions */}
        <div className="hidden lg:flex gap-4 items-center">
          <Link to="/cart" className="relative">
            <FaShoppingCart className="text-2xl text-white hover:text-gray-200 transition-colors"/>
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                {totalItems > 99 ? '99+' : totalItems}
              </span>
            )}
          </Link>
          {user ? (
            <button
              onClick={()=>{
                logout();
                navigate("/");
              }}
              className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition">
              Logout
            </button>
          ) : ( 
            <Link to="/auth"
              className="bg-white text-black/85 px-4 py-2 rounded-md hover:bg-gray-200 transition"
            >
              Login
            </Link>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button 
          className="lg:hidden text-white text-2xl"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-black/95 border-t border-gray-700">
          <div className="px-4 py-4 space-y-3">
            {/* Mobile Navigation Links */}
            <ul className="space-y-2">
              <li className={linkClass("home")}>
                <Link to="/" onClick={() => {setActive("home"); setMobileMenuOpen(false);}}>
                  Home
                </Link>
              </li>
              <li className={linkClass("products")}>
                <Link to="/AllProducts" onClick={() => {setActive("products"); setMobileMenuOpen(false);}}>
                  Products
                </Link>
              </li>
              <li className={linkClass("nearby")}>
                <Link to="/nearby-products" onClick={() => {setActive("nearby"); setMobileMenuOpen(false);}}>
                  <span className="flex items-center gap-2">
                    <FaMapMarkerAlt className="text-sm" />
                    Nearby
                  </span>
                </Link>
              </li>
              <li className={linkClass("orders")}>
                <Link to="/orders" onClick={() => {setActive("orders"); setMobileMenuOpen(false);}}>
                  Orders
                </Link>
              </li>
              <li className={linkClass("/about")}>
                <Link to ="/about" onClick={() => {setActive("/about"); setMobileMenuOpen(false);}}>
                  About
                </Link>
              </li>
            </ul>

            {/* Mobile User Info */}
            {user && (
              <div className="py-2 border-t border-gray-700">
                <h3 className="text-white text-sm font-semibold">Welcome,<span className="text-yellow-400"> {user.displayName}</span></h3>
              </div>
            )}

            {/* Mobile Actions */}
            <div className="flex gap-4 items-center pt-3 border-t border-gray-700">
              <Link to="/cart" className="relative" onClick={() => setMobileMenuOpen(false)}>
                <FaShoppingCart className="text-2xl text-white hover:text-gray-200 transition-colors"/>
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                    {totalItems > 99 ? '99+' : totalItems}
                  </span>
                )}
              </Link>
              {user ? (
                <button
                  onClick={()=>{
                    logout();
                    navigate("/");
                    setMobileMenuOpen(false);
                  }}
                  className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition">
                  Logout
                </button>
              ) : ( 
                <Link to="/auth"
                  onClick={() => setMobileMenuOpen(false)}
                  className="bg-white text-black/85 px-4 py-2 rounded-md hover:bg-gray-200 transition"
                >
                  Login
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
