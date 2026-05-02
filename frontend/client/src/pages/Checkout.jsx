import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useLocation } from "../context/LocationContext";
import { FaMapMarkerAlt, FaPlus, FaCreditCard, FaMoneyBillWave } from "react-icons/fa";
import api from "../utils/api";

const Checkout = () => {
  const navigate = useNavigate();
  const { cartItems, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const { selectedLocation, userAddress } = useLocation();
  
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [deliveryMethod, setDeliveryMethod] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Address form state
  const [newAddress, setNewAddress] = useState({
    name: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    postalCode: "",
    type: "home"
  });

  // Check if location is nearby for express/featured delivery
  const isLocationNearby = () => {
    if (!selectedLocation || !userAddress) return false;
    
    // Define nearby areas (same as DeliverySelector)
    const nearbyAreas = [
      '110001', '110002', '110003', '110004', '110005', // Central Delhi
      '400001', '400002', '400003', '400004', '400005', // Mumbai Central
      '700001', '700002', '700003', '700004', '700005', // Kolkata Central
      '600001', '600002', '600003', '600004', '600005', // Chennai Central
      '560001', '560002', '560003', '560004', '560005', // Bangalore
      '500001', '500002', '500003', '500004', '500005', // Hyderabad
      '110006', '110007', '110008', // Delhi NCR
      '400006', '400007', // Mumbai extended
      '700006', // Kolkata extended
      '600006', // Chennai extended
    ];

    // Check if user address contains any nearby area
    const isNearby = nearbyAreas.some(area => 
      userAddress.includes(area) || 
      userAddress.toLowerCase().includes('delhi') ||
      userAddress.toLowerCase().includes('mumbai') ||
      userAddress.toLowerCase().includes('kolkata') ||
      userAddress.toLowerCase().includes('chennai') ||
      userAddress.toLowerCase().includes('bangalore') ||
      userAddress.toLowerCase().includes('hyderabad') ||
      userAddress.toLowerCase().includes('pune') ||
      userAddress.toLowerCase().includes('noida') ||
      userAddress.toLowerCase().includes('gurgaon')
    );

    return isNearby;
  };

  // Get all available delivery methods (consumer can choose any)
  const getAvailableDeliveryMethods = () => {
    return [
      { id: 'express', name: '60 Minute Delivery', description: 'Get your order within 60 minutes' },
      { id: 'featured', name: 'Featured Express Delivery', description: 'Try at home for 10 minutes before confirming your order' },
      { id: 'standard', name: 'Standard Delivery', description: 'Regular delivery within 3-5 business days' }
    ];
  };

  // Real user addresses from database
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [addressesLoading, setAddressesLoading] = useState(false);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!user) {
      navigate("/auth");
    }
  }, [user, navigate]);

  // Redirect to cart if empty
  useEffect(() => {
    if (cartItems.length === 0) {
      navigate("/cart");
    }
  }, [cartItems, navigate]);

  // Fetch user addresses
  useEffect(() => {
    if (user) {
      fetchUserAddresses();
    }
  }, [user]);

  const fetchUserAddresses = async () => {
    if (!user) return;
    
    try {
      setAddressesLoading(true);
      const response = await api.get('/consumers/get-addresses');
      
      console.log('Addresses API response:', response);
      
      console.log('Full API response structure:', JSON.stringify(response, null, 2));
      
      // Handle the actual API response structure
      if (response.data && response.data.data && Array.isArray(response.data.data)) {
        console.log('Found addresses in response.data.data:', response.data.data);
        setSavedAddresses(response.data.data);
      } else if (response.data && Array.isArray(response.data)) {
        console.log('Found addresses in response.data:', response.data);
        setSavedAddresses(response.data);
      } else if (response.data && response.data.success === true && response.data.data) {
        // Handle case where addresses are in data.data but API returns success structure
        console.log('Found addresses in success response:', response.data.data);
        setSavedAddresses(Array.isArray(response.data.data) ? response.data.data : []);
      } else if (response.data && response.data.success === true && !response.data.data) {
        // Handle case where API returns success but no addresses (empty array)
        console.log('API returned success but no addresses');
        setSavedAddresses([]);
      } else {
        console.log('No addresses found or unexpected response structure:', response);
        setSavedAddresses([]);
      }
    } catch (error) {
      console.error('Error fetching addresses:', error);
      setSavedAddresses([]);
    } finally {
      setAddressesLoading(false);
    }
  };

  const handleAddressSelect = (address) => {
    setSelectedAddress(address);
    setShowNewAddressForm(false);
  };

  const handleNewAddress = () => {
    setSelectedAddress(null);
    setShowNewAddressForm(true);
    setNewAddress({
      name: "",
      phone: "",
      addressLine1: "",
      addressLine2: "",
      city: "",
      state: "",
      pincode: "",
      type: "home"
    });
  };

  const handleSaveAddress = async () => {
    // Validate address
    if (!newAddress.name || !newAddress.phone || !newAddress.addressLine1 || !newAddress.city || !newAddress.state || !newAddress.pincode) {
      alert("Please fill all required fields");
      return;
    }

    try {
      // Save address to database
      const addressData = {
        fullName: newAddress.name,
        phoneNumber: newAddress.phone,
        addressLine1: newAddress.addressLine1,
        addressLine2: newAddress.addressLine2 || "",
        city: newAddress.city,
        state: newAddress.state,
        postalCode: newAddress.pincode,
        country: "India"
      };

      const response = await api.post('/consumers/add-address', addressData);
      
      console.log('Address saved:', response);
      
      // Refresh addresses list
      await fetchUserAddresses();
      
      // Select the newly saved address
      if (response.data && response.data.data) {
        setSelectedAddress(response.data.data);
      }
      
      setShowNewAddressForm(false);
      
      // Reset form
      setNewAddress({
        name: "",
        phone: "",
        addressLine1: "",
        addressLine2: "",
        city: "",
        state: "",
        pincode: "",
        type: "home"
      });
      
      alert("Address saved successfully!");
      
    } catch (error) {
      console.error('Error saving address:', error);
      alert(error.response?.data?.message || "Failed to save address. Please try again.");
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      alert("Please select a delivery address");
      return;
    }

    if (!deliveryMethod) {
      alert("Please select a delivery method");
      return;
    }

    if (!user) {
      alert("Please login to place an order");
      navigate("/auth");
      return;
    }

    setIsProcessing(true);

    try {
      // Group cart items by seller to create separate orders
      const ordersBySeller = {};
      
      // First, try to fetch seller information for items that don't have it
      const itemsWithSeller = await Promise.all(
        cartItems.map(async (item) => {
          if (item.sellerId || item.seller) {
            return item; // Already has seller info
          }
          
          try {
            // Fetch product details to get seller information
            const response = await api.get(`/products/product/${item.productId}`);
            const product = response.data.data?.product || response.data.product || response.data;
            
            console.log('Fetched product for seller info:', product);
            
            const sellerId = product.productSeller?._id || product.productSeller || product.seller?._id || product.seller;
            
            if (sellerId) {
              return {
                ...item,
                sellerId: sellerId,
                seller: product.productSeller || product.seller
              };
            } else {
              // Fallback: Skip items without valid seller information
              console.warn('No seller found for product, skipping item');
              return null; // Return null to filter out this item
            }
          } catch (error) {
            console.error('Failed to fetch seller info for product:', item.productId, error);
            // Fallback: Skip items that can't get seller info
            console.warn('API failed, skipping item');
            return null; // Return null to filter out this item
          }
        })
      );

      // Filter out null items and process valid items
      const validItems = itemsWithSeller.filter(item => item !== null);

      validItems.forEach(item => {
        const sellerId = item.sellerId || item.seller?._id || item.seller || item.productSeller?._id || item.productSeller;
        if (!sellerId) {
          console.error("Item missing seller information:", item);
          // Skip items without seller information for now
          return;
        }
        
        if (!ordersBySeller[sellerId]) {
          ordersBySeller[sellerId] = [];
        }
        ordersBySeller[sellerId].push(item);
      });

      // Check if we have any valid items to order
      const validSellers = Object.keys(ordersBySeller);
      if (validSellers.length === 0) {
        throw new Error("No items with valid seller information found in cart");
      }

      console.log("Creating orders for sellers:", validSellers);

      const orderPromises = Object.entries(ordersBySeller).map(async ([sellerId, items]) => {
        // Get coordinates for the delivery address
        let deliveryCoordinates;
        
        if (selectedAddress.coordinates) {
          // Use coordinates if they exist in the address
          deliveryCoordinates = selectedAddress.coordinates;
          console.log("🔍 Using existing coordinates from address:", deliveryCoordinates);
        } else {
          // Geocode the address to get coordinates
          try {
            const addressString = `${selectedAddress.addressLine1}, ${selectedAddress.city}, ${selectedAddress.state}, ${selectedAddress.postalCode}, India`;
            console.log("🔍 Geocoding address:", addressString);
            console.log("🔍 Address components:", {
              addressLine1: selectedAddress.addressLine1,
              city: selectedAddress.city,
              state: selectedAddress.state,
              postalCode: selectedAddress.postalCode
            });
            
            // Using OpenStreetMap Nominatim API for geocoding (free)
            const geocodeUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(addressString)}`;
            console.log("🔍 Geocoding URL:", geocodeUrl);
            
            const geocodeResponse = await fetch(geocodeUrl);
            console.log("🔍 Geocode response status:", geocodeResponse.status);
            
            const geocodeData = await geocodeResponse.json();
            console.log("🔍 Geocode response data:", geocodeData);
            
            if (geocodeData && geocodeData.length > 0) {
              const { lat, lon } = geocodeData[0];
              deliveryCoordinates = {
                type: "Point",
                coordinates: [parseFloat(lon), parseFloat(lat)]
              };
              console.log("🔍 Geocoded coordinates:", deliveryCoordinates);
              console.log("🔍 Raw lat/lon:", { lat, lon });
            } else {
              console.log("🔍 No results found in geocoding response");
              throw new Error("No coordinates found for address");
            }
          } catch (error) {
            console.error("🔥 Geocoding failed, using fallback coordinates:", error);
            console.error("🔥 Error details:", error.message, error.stack);
            
            // Try to use location context coordinates first
            if (selectedLocation && selectedLocation.coordinates) {
              deliveryCoordinates = {
                type: "Point",
                coordinates: selectedLocation.coordinates
              };
              console.log("🔍 Using location context coordinates:", deliveryCoordinates);
            } else {
              // Final fallback to Delhi coordinates
              deliveryCoordinates = {
                type: "Point",
                coordinates: [77.2090, 28.6139]
              };
              console.log("🔍 Using Delhi fallback coordinates:", deliveryCoordinates);
            }
          }
        }
        
        // Create order data for each seller
        const orderData = {
          consumer: user._id,
          seller: sellerId,
          items: items.map(item => ({
            product: item.productId || item._id, // Handle different ID field names
            variant: item.variantId || null,
            quantity: item.quantity
          })),
          totalAmount: items.reduce((sum, item) => sum + (item.price * item.quantity), 0),
          orderType: deliveryMethod, // Use selected delivery method
          shippingAddress: selectedAddress._id, // Use real address ID from database
          deliveryLocation: deliveryCoordinates,
          paymentMethod: paymentMethod === "cod" ? "cash_on_delivery" : "credit_card",
          paymentDetails: paymentMethod === "cod" ? {
            transactionId: null,
            paidAmount: 0,
            paymentDate: null,
            refundAmount: 0,
            refundDate: null,
          } : {
            transactionId: "TXN_" + Date.now(),
            paidAmount: items.reduce((sum, item) => sum + (item.price * item.quantity), 0),
            paymentDate: new Date(),
            refundAmount: 0,
            refundDate: null,
          }
        };

        console.log("🔍 Selected address data:", selectedAddress);
        console.log("🔍 Final delivery coordinates:", deliveryCoordinates);
        console.log("Creating order for seller:", sellerId, "with data:", orderData);

        // Create single order for this seller
        return api.post('/orders/create-order', orderData);
      });

      // Execute all order creation requests
      const responses = await Promise.all(orderPromises);
      
      console.log("Orders created successfully:", responses);

      // Clear cart and redirect to orders page
      clearCart();
      alert("Order placed successfully!");
      navigate("/orders");
      
    } catch (error) {
      console.error("Error placing order:", error);
      alert(error.response?.data?.message || "Failed to place order. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center py-20">
          <h2 className="text-2xl font-semibold mb-4">Please Login to Continue</h2>
          <p className="text-gray-600 mb-6">You need to be logged in to place an order.</p>
          <button
            onClick={() => navigate("/auth")}
            className="bg-black text-white px-8 py-3 rounded-lg font-semibold hover:bg-gray-800"
          >
            Login to Continue
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Left Column - Address & Payment */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Delivery Address */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <FaMapMarkerAlt className="text-gray-600" />
              Delivery Address
            </h2>

            {/* Saved Addresses */}
            <div className="space-y-3 mb-4">
              {addressesLoading ? (
                <div className="text-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900 mx-auto"></div>
                  <p className="text-sm text-gray-600 mt-2">Loading addresses...</p>
                </div>
              ) : !Array.isArray(savedAddresses) || savedAddresses.length === 0 ? (
                <div className="text-center py-4 text-gray-500">
                  <p>No saved addresses found</p>
                  <p className="text-sm">Add a new address below</p>
                </div>
              ) : (
                savedAddresses.map((address) => (
                  <div
                    key={address._id}
                    className={`border rounded-lg p-4 cursor-pointer transition-all ${
                      selectedAddress?._id === address._id
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => handleAddressSelect(address)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-semibold">{address.fullName}</span>
                          <span className="text-xs bg-gray-200 px-2 py-1 rounded-full">
                            Default
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm mb-1">
                          {address.addressLine1}
                          {address.addressLine2 && `, ${address.addressLine2}`}
                        </p>
                        <p className="text-gray-600 text-sm mb-1">
                          {address.city}, {address.state} - {address.postalCode}
                        </p>
                        <p className="text-gray-600 text-sm">{address.phoneNumber}</p>
                      </div>
                      <div className="w-4 h-4 rounded-full border-2 border-gray-300 flex items-center justify-center">
                        {selectedAddress?._id === address._id && (
                          <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Add New Address Button */}
            <button
              onClick={handleNewAddress}
              className="w-full border-2 border-dashed border-gray-300 rounded-lg p-4 text-gray-600 hover:border-gray-400 hover:text-gray-700 transition-colors flex items-center justify-center gap-2"
            >
              <FaPlus />
              Add New Address
            </button>
          </div>

          {/* Delivery Method Selection */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <FaMapMarkerAlt className="text-gray-600" />
              Delivery Method
            </h2>

            <div className="space-y-3">
              {getAvailableDeliveryMethods().map((method) => (
                <label
                  key={method.id}
                  className={`
                    relative border rounded-xl p-4 cursor-pointer transition-all duration-200
                    ${deliveryMethod === method.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}
                  `}
                >
                  <input
                    type="radio"
                    name="deliveryMethod"
                    value={method.id}
                    checked={deliveryMethod === method.id}
                    onChange={(e) => setDeliveryMethod(e.target.value)}
                    className="sr-only"
                  />
                  
                  <div className="flex items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className={`font-semibold ${deliveryMethod === method.id ? 'text-blue-900' : 'text-gray-900'}`}>
                          {method.name}
                        </h4>
                        {deliveryMethod === method.id && (
                          <span className="text-xs bg-blue-500 text-white px-2 py-1 rounded">
                            Selected
                          </span>
                        )}
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-2">
                        {method.description}
                      </p>
                      
                      {method.id === 'express' && (
                        <div className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                          Fastest delivery available
                        </div>
                      )}
                      
                      {method.id === 'featured' && (
                        <div className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded">
                          Premium service with extra care
                        </div>
                      )}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* New Address Form */}
          {showNewAddressForm && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4">Add New Address</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Address Type</label>
                  <select
                    value={newAddress.type}
                    onChange={(e) => setNewAddress({...newAddress, type: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  >
                    <option value="home">Home</option>
                    <option value="work">Office</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    value={newAddress.name}
                    onChange={(e) => setNewAddress({...newAddress, name: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    placeholder="Home, Office, etc."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={newAddress.phone}
                    onChange={(e) => setNewAddress({...newAddress, phone: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    placeholder="+91 98765 43210"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Postal Code</label>
                  <input
                    type="text"
                    value={newAddress.postalCode}
                    onChange={(e) => setNewAddress({...newAddress, postalCode: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    placeholder="122001"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Address Line 1</label>
                  <input
                    type="text"
                    value={newAddress.addressLine1}
                    onChange={(e) => setNewAddress({...newAddress, addressLine1: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    placeholder="Street address"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Address Line 2 (Optional)</label>
                  <input
                    type="text"
                    value={newAddress.addressLine2}
                    onChange={(e) => setNewAddress({...newAddress, addressLine2: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    placeholder="Apartment, suite, etc."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    value={newAddress.city}
                    onChange={(e) => setNewAddress({...newAddress, city: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    placeholder="Gurgaon"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                  <input
                    type="text"
                    value={newAddress.state}
                    onChange={(e) => setNewAddress({...newAddress, state: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    placeholder="Haryana"
                  />
                </div>
                
                <div className="flex gap-3 mt-4">
                  <button
                    type="button"
                    onClick={handleSaveAddress}
                    className="flex-1 bg-black text-white px-6 py-2 rounded-lg font-semibold hover:bg-gray-800"
                  >
                    Save Address
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowNewAddressForm(false)}
                    className="flex-1 border border-gray-300 px-6 py-2 rounded-lg font-semibold hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Payment Method */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-4">Payment Method</h2>
            
            <div className="space-y-3">
              <label className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-4 h-4"
                />
                <FaMoneyBillWave className="text-green-600" />
                <div>
                  <div className="font-medium">Cash on Delivery</div>
                  <div className="text-sm text-gray-600">Pay when you receive your order</div>
                </div>
              </label>
              
              <label className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                <input
                  type="radio"
                  name="payment"
                  value="card"
                  checked={paymentMethod === "card"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-4 h-4"
                />
                <FaCreditCard className="text-blue-600" />
                <div>
                  <div className="font-medium">Credit/Debit Card</div>
                  <div className="text-sm text-gray-600">Secure online payment</div>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right Column - Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-gray-200 rounded-xl p-6 sticky top-6">
            <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
            
            {/* Cart Items Preview */}
            <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
              {cartItems.map((item) => (
                <div key={item._id} className="flex gap-3 pb-3 border-b">
                  <div className="w-12 h-12 bg-gray-100 rounded flex-shrink-0">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.productName}
                        className="w-full h-full object-cover rounded"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-200 rounded flex items-center justify-center">
                        <span className="text-xs text-gray-500">No Img</span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">{item.productName}</div>
                    <div className="text-xs text-gray-600">{item.variantInfo}</div>
                    <div className="text-xs text-gray-600">Qty: {item.quantity}</div>
                  </div>
                  <div className="text-sm font-semibold">Rs.{item.price * item.quantity}</div>
                </div>
              ))}
            </div>

            {/* Price Breakdown */}
            <div className="space-y-2 pt-3 border-t">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal ({cartItems.length} items)</span>
                <span>Rs.{totalPrice}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Delivery</span>
                <span className="text-green-600">Free</span>
              </div>
              <div className="flex justify-between font-semibold text-lg pt-2 border-t">
                <span>Total</span>
                <span>Rs.{totalPrice}</span>
              </div>
            </div>

            {/* Delivery Address Summary */}
            {selectedAddress && (
              <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                <div className="text-sm font-medium text-gray-700 mb-2">Delivering to:</div>
                <div className="text-xs text-gray-600">
                  <div className="font-medium">{selectedAddress.fullName}</div>
                  <div>
                    {selectedAddress.addressLine1}
                    {selectedAddress.addressLine2 && `, ${selectedAddress.addressLine2}`}
                  </div>
                  <div>{selectedAddress.city}, {selectedAddress.state} - {selectedAddress.postalCode}</div>
                  <div>{selectedAddress.phoneNumber}</div>
                </div>
              </div>
            )}

            {/* Place Order Button */}
            <button
              onClick={handlePlaceOrder}
              disabled={!selectedAddress || !deliveryMethod || isProcessing}
              className="w-full bg-black text-white py-3 rounded-xl font-semibold hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors mt-4"
            >
              {isProcessing ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Processing...
                </div>
              ) : (
                "Place Order"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
