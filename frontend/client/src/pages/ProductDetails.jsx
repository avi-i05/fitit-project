import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DeliverySelector from "../components/DeliverySelector";
import LocationPicker from "../components/LocationPicker";
import { useCart } from "../context/CartContext";
import { useLocation } from "../context/LocationContext";
import { FaStar, FaShoppingCart, FaHeart, FaShare, FaMapMarkerAlt } from "react-icons/fa";

// Import API for real data fetching
import api from "../utils/api";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, isLoading: cartLoading } = useCart();
  const { selectedLocation, userAddress, updateLocation, locationStatus } = useLocation();
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState(null);
  const [mainImage, setMainImage] = useState(null);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [showLocationPicker, setShowLocationPicker] = useState(false);

  // Handle location selection
  const handleLocationSelect = (location, address) => {
    console.log('Location selected in product details:', location, address);
    setShowLocationPicker(false);
    
    // Update location using context (this automatically saves to localStorage)
    updateLocation(location, address);
  };

  // Fetch real product data from API
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        
        // Fetch product by ID using the correct backend route
        const response = await api.get(`/products/product/${id}`);
        console.log('Product details response:', response);
        
        if (response.data && response.data.data) {
          const responseData = response.data.data;
          
          // Handle the response structure: { product, variants }
          const productData = responseData.product || responseData;
          const variants = responseData.variants || [];
          
          console.log('Parsed product data:', productData);
          console.log('Parsed variants:', variants);
          
          // Normalize product data to ensure consistent structure
          const normalizedProduct = {
            ...productData,
            variants: variants,
            productName: productData.productName || productData.name || 'Unknown Product',
            rating: productData.rating || 4.0,
            reviews: productData.reviews || 0,
            isNew: productData.isNew || false,
            isSale: productData.isSale || false,
            originalPrice: productData.originalPrice || null,
            brand: productData.brand || 'Unknown Brand',
            category: productData.category || 'General'
          };
          
          console.log('Normalized product:', normalizedProduct);
          setProduct(normalizedProduct);
        } else {
          throw new Error('Product not found');
        }
      } catch (error) {
        console.error('Error fetching product:', error);
        
        // Show error message and redirect to products page
        alert('Product not found or unable to load product details. Please try again.');
        navigate("/AllProducts");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProduct();
    }
  }, [id, navigate]);

  // Get best available image - consistent with ProductCard
  const getBestImage = (productData, variantData) => {
    // Try variant images first
    if (variantData?.images?.[0]) return variantData.images[0];
    // Fallback to first variant of product
    if (productData?.variants?.[0]?.images?.[0]) return productData.variants[0].images[0];
    // Handle different data structures
    if (productData?.images?.[0]) return productData.images[0];
    if (productData?.image) return productData.image;
    if (productData?.imageUrl) return productData.imageUrl;
    return null;
  };

  // Get no image placeholder
  const getNoImagePlaceholder = () => {
    return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect x='2' y='2' width='20' height='20' rx='2' fill='%23f3f4f6'/%3E%3Crect x='8' y='8' width='8' height='8' rx='1' fill='%23e5e7eb'/%3E%3Ctext x='6' y='12' font-family='Arial, sans-serif' font-size='10' fill='%23ffffff' text-anchor='middle'%3ENo%3C/text%3E%3C/text%3E%3C/svg%3E";
  };

  // Initialize selected variant and main image when product loads
  useEffect(() => {
    if (product && product.variants && product.variants.length > 0) {
      setSelectedVariant(product.variants[0]);
      const bestImage = getBestImage(product, product.variants[0]);
      setMainImage(bestImage);
    } else if (product) {
      // Handle case where product might not have variants but has images
      const bestImage = getBestImage(product, null);
      setMainImage(bestImage);
    }
  }, [product]);

  // Early returns after all hooks are defined
  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="text-center py-20">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Product Not Found</h2>
          <p className="text-gray-500 mb-6">The product you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate("/AllProducts")}
            className="bg-black text-white px-8 py-3 rounded-lg font-semibold hover:bg-gray-800"
          >
            Back to Products
          </button>
        </div>
      </div>
    );
  }

  const sizes = product && product.variants ? [...new Set(product.variants.map(v => v.size).filter(Boolean))] : [];
  const colors = product && product.variants ? [...new Set(product.variants.map(v => v.color).filter(Boolean))] : [];

  const handleSizeChange = (size) => {
    const variant = product.variants.find(v => v.size === size);
    if (variant) {
      setSelectedVariant(variant);
      const bestImage = getBestImage(product, variant);
      setMainImage(bestImage);
    }
  };

  const handleColorChange = (color) => {
    const variant = product.variants.find(v => v.color === color);
    if (variant) {
      setSelectedVariant(variant);
      const bestImage = getBestImage(product, variant);
      setMainImage(bestImage);
    }
  };

  const handleAddToCart = async () => {
    if (!selectedVariant) {
      alert("Please select a variant");
      return;
    }

    setIsAddingToCart(true);
    
    try {
      await addToCart(product, selectedVariant, quantity);
      alert("Product added to cart successfully!");
    } catch (error) {
      console.error("Error adding to cart:", error);
      alert("Failed to add to cart. Please try again.");
    } finally {
      setIsAddingToCart(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">

      <div className="grid md:grid-cols-2 gap-10">

        {/* IMAGE SECTION */}
        <div>
          {/* Main Image */}
          <div className="bg-gray-100 rounded-lg overflow-hidden mb-4">
            {mainImage ? (
              <img
                src={mainImage}
                alt={product.productName}
                className="w-full h-96 object-cover"
              />
            ) : (
              <div className="w-full h-96 bg-gray-200 flex items-center justify-center">
                <img 
                  src={getNoImagePlaceholder()}
                  alt="No image available"
                  className="w-24 h-24 object-contain"
                />
              </div>
            )}
          </div>

          {/* Thumbnail Images */}
          {selectedVariant && selectedVariant.images && selectedVariant.images.length > 0 && (
            <div className="grid grid-cols-4 gap-2">
              {selectedVariant.images.map((image, index) => (
                <div
                  key={index}
                  className={`bg-gray-100 rounded-lg overflow-hidden cursor-pointer border-2 ${
                    mainImage === image ? 'border-blue-500' : 'border-transparent'
                  }`}
                  onClick={() => setMainImage(image)}
                >
                  <img
                    src={image}
                    alt={`${product.productName} ${index + 1}`}
                    className="w-full h-20 object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* PRODUCT INFO SECTION */}
        <div>
          {/* Product Name and Badges */}
          <div className="mb-4">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {product.productName}
            </h1>
            
            {/* Badges */}
            <div className="flex gap-2 mb-3">
              {product.isNew && (
                <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                  New
                </span>
              )}
              {product.isSale && (
                <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">
                  Sale
                </span>
              )}
              <span className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-full">
                {product.productCategory || 'General'}
              </span>
            </div>
          </div>

          {/* Rating and Reviews */}
          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <FaStar
                  key={i}
                  className={`w-4 h-4 ${
                    i < Math.floor(product.rating) ? 'text-yellow-400' : 'text-gray-300'
                  }`}
                />
              ))}
              <span className="text-sm text-gray-600 ml-1">
                {product.rating} ({product.reviews} reviews)
              </span>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl font-bold text-gray-900">
              Rs.{selectedVariant?.price || (product?.variants?.[0]?.price) || 0}
            </span>
            {product?.originalPrice && (
              <span className="text-xl text-gray-500 line-through">
                Rs.{product.originalPrice}
              </span>
            )}
            {product?.isSale && product?.originalPrice && (
              <span className="bg-red-100 text-red-800 text-sm px-2 py-1 rounded">
                {Math.round((1 - (selectedVariant?.price || product?.variants?.[0]?.price || 0) / product.originalPrice) * 100)}% OFF
              </span>
            )}
          </div>

          {/* Description */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-2">Description</h3>
            <p className="text-gray-600 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Brand */}
          <div className="mb-6">
            <span className="text-sm text-gray-600">Brand: </span>
            <span className="font-medium">{product.brand || 'Unknown Brand'}</span>
          </div>

          {/* Seller Information */}
          {product.productSeller && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-2">Seller Information</h3>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                {product.productSeller.ownerImage && (
                  <img 
                    src={product.productSeller.ownerImage} 
                    alt={product.productSeller.fullName}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                )}
                <div>
                  <p className="font-medium">{product.productSeller.fullName}</p>
                  <p className="text-sm text-gray-600">{product.productSeller.email}</p>
                  <p className="text-sm text-gray-500">Type: {product.productSeller.sellerType}</p>
                </div>
              </div>
            </div>
          )}

          {/* Variant Selection */}
          <div className="mb-6">
            {/* Size Selection */}
            <div className="mb-4">
              <h3 className="text-lg font-semibold mb-2">Size</h3>
              <div className="flex gap-2">
                {sizes.map(size => (
                  <button
                    key={size}
                    onClick={() => handleSizeChange(size)}
                    className={`px-4 py-2 border rounded-lg font-medium transition-colors ${
                      selectedVariant?.size === size
                        ? 'border-blue-500 bg-blue-50 text-blue-600'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Selection */}
            <div className="mb-4">
              <h3 className="text-lg font-semibold mb-2">Color</h3>
              <div className="flex gap-2">
                {colors.map(color => (
                  <button
                    key={color}
                    onClick={() => handleColorChange(color)}
                    className={`px-4 py-2 border rounded-lg font-medium transition-colors ${
                      selectedVariant?.color === color
                        ? 'border-blue-500 bg-blue-50 text-blue-600'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Stock Information */}
          <div className="mb-6">
            <span className={`text-sm font-medium ${
              selectedVariant?.stock > 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {selectedVariant?.stock > 0 
                ? `${selectedVariant.stock} in stock` 
                : 'Out of stock'
              }
            </span>
          </div>

          {/* Quantity and Add to Cart */}
          <div className="flex gap-4 mb-6">
            <div className="flex items-center border border-gray-300 rounded-lg">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-3 py-2 hover:bg-gray-100"
              >
                -
              </button>
              <span className="px-4 py-2 font-medium">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="px-3 py-2 hover:bg-gray-100"
              >
                +
              </button>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={!selectedVariant || selectedVariant.stock === 0 || isAddingToCart}
              className={`flex-1 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 ${
                !selectedVariant || selectedVariant.stock === 0
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : isAddingToCart
                  ? 'bg-gray-400 text-white'
                  : 'bg-black text-white hover:bg-gray-800'
              }`}
            >
              {isAddingToCart ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Adding...
                </>
              ) : (
                <>
                  <FaShoppingCart />
                  Add to Cart
                </>
              )}
            </button>
          </div>

          {/* Additional Actions */}
          <div className="flex gap-4">
            <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
              <FaHeart />
              Wishlist
            </button>
            <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
              <FaShare />
              Share
            </button>
          </div>
        </div>
      </div>

        {/* Location Setting */}
        <div className="mt-12 bg-gray-50 rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <FaMapMarkerAlt className="text-red-500" />
            Delivery Location
          </h3>
          
          {selectedLocation ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                <div>
                  <p className="font-medium text-green-600">Location Set</p>
                  <p className="text-sm text-gray-600">
                    {userAddress || `${selectedLocation.coordinates[1].toFixed(4)}, ${selectedLocation.coordinates[0].toFixed(4)}`}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setShowLocationPicker(true);
                  }}
                  className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 text-sm"
                >
                  Change Location
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-6">
              <FaMapMarkerAlt className="text-4xl text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 mb-4">Set your location to see delivery options</p>
              <button
                onClick={() => {
                  setShowLocationPicker(true);
                }}
                className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800"
              >
                Set Location
              </button>
            </div>
          )}
          
          {showLocationPicker && (
            <div className="mt-4">
              <LocationPicker
                onLocationSelect={handleLocationSelect}
                onClose={() => setShowLocationPicker(false)}
              />
            </div>
          )}
        </div>

        {/* Delivery Information */}
        <div className="mt-12">
          <DeliverySelector userLocation={userAddress} />
        </div>
      </div>
  );
}