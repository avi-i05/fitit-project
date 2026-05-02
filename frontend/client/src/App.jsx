import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Men from "./pages/Men";
import Women from "./pages/Women";
import Kids from "./pages/Kids";
import Accessories from "./pages/Accessories";
import Auth from "./pages/Auth";
import Contact from "./pages/Contact";
import ProductDetails from "./pages/ProductDetails";
import About from "./pages/About";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderTracking from "./pages/OrderTracking";
import AllProducts from "./pages/AllProducts";
import Orders from "./pages/Orders";
import NearbyProductsPage from "./pages/NearbyProducts";
import LocationTest from "./components/LocationTest";
import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";
import { LocationProvider } from "./context/LocationContext";
import { PaginationProvider } from "./context/PaginationContext";
const App = () => {
  return (
    <LocationProvider>
      <PaginationProvider>
        <CartProvider>
          <Navbar />
          <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/men" element={<Men />} />
        <Route path="/women" element={<Women />} />
        <Route path="/kids" element={<Kids />} />
        <Route path="/accessories" element={<Accessories />} />
        <Route path="/contact" element={<Contact/>}/>
        <Route path="/auth" element={<Auth/>}/>
        <Route path="/product/:id" element={<ProductDetails/>}/>
        <Route path="/about" element={<About/>}/>
        <Route path="/cart" element={<Cart/>}/>
        <Route path="/checkout" element={<Checkout/>}/>
        <Route path="/order-tracking/:orderId" element={<OrderTracking/>}/>
        <Route path="/AllProducts" element={<AllProducts/>}/>
        <Route path="/orders" element={<Orders/>}/>
        <Route path="/nearby-products" element={<NearbyProductsPage/>}/>
        <Route path="/test-location" element={<LocationTest/>}/>
      </Routes>
        </CartProvider>
      </PaginationProvider>
    </LocationProvider>
  );
};

export default App;
