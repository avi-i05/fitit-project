import React, { useState } from 'react';
import { FaHeart, FaShoppingCart, FaClock, FaTruck } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const ProductCard = ({ 
  product, 
  variant = null, 
  showAddToCart = true, 
  showWishlist = true,
  className = "",
  size = "medium",
  userLocation = null
}) => {
  const navigate = useNavigate();
  const { addToCart, isLoading } = useCart();
  const [isHovered, setIsHovered] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  // Get best available image - consistent with ProductDetails
  const getImage = () => {
    // Try variant images first
    if (variant?.images?.[0]) return variant.images[0];
    // Fallback to first variant of product
    if (product?.variants?.[0]?.images?.[0]) return product.variants[0].images[0];
    // Handle different data structures
    if (product?.images?.[0]) return product.images[0];
    if (product?.image) return product.image;
    if (product?.imageUrl) return product.imageUrl;
    return null;
  };

  // Get the price (variant price takes priority)
  const getPrice = () => {
    if (variant?.price) return variant.price;
    if (product.variants?.[0]?.price) return product.variants[0].price;
    return 0;
  };

  // Get the product name
  const getName = () => {
    return product.productName || product.name || 'Unknown Product';
  };

  // Get variant info
  const getVariantInfo = () => {
    const variantToUse = variant || product.variants?.[0];
    if (!variantToUse) return '';
    const parts = [];
    if (variantToUse.size) parts.push(`Size: ${variantToUse.size}`);
    if (variantToUse.color) parts.push(`Color: ${variantToUse.color}`);
    return parts.join(' | ');
  };

  // Get the first variant for cart operations
  const getFirstVariant = () => {
    return variant || product.variants?.[0];
  };

  // Check if express delivery is available
  const isExpressDeliveryAvailable = () => {
    if (!userLocation) return false;
    // Implement logic to check if express delivery is available
    // For now, just return true
    return true;
  };

  // Get delivery badge info
  const getDeliveryBadge = () => {
    if (isExpressDeliveryAvailable()) {
      return {
        text: '60 MIN',
        icon: FaClock,
        color: 'bg-green-500',
        tooltip: '60 minute delivery available'
      };
    }
    return {
      text: 'STANDARD',
      icon: FaTruck,
      color: 'bg-blue-500',
      tooltip: 'Standard delivery (3-5 days)'
    };
  };

  // Handle add to cart
  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isAddingToCart) return;
    
    setIsAddingToCart(true);
    
    try {
      const variantToUse = variant || product.variants?.[0];
      if (!variantToUse) {
        console.error('No variant available for this product');
        return;
      }
      
      await addToCart(product, variantToUse, 1);
      
      // Optional: Show success feedback
      console.log('Product added to cart successfully!');
      
    } catch (error) {
      console.error('Error adding to cart:', error);
    } finally {
      setIsAddingToCart(false);
    }
  };

  // Handle product click
  const handleProductClick = () => {
    // Log complete product structure for debugging
    console.log('Complete product data:', JSON.stringify(product, null, 2));
    
    // Try multiple possible ID fields from different API responses
    const productId = product._id || product.id || product.productId || product.product_id;
    
    // Also try slug as fallback if available
    const productSlug = product.slug || product.productSlug;
    
    console.log('Product click analysis:', { 
      product, 
      productId, 
      productSlug,
      availableFields: Object.keys(product)
    });
    
    if (productId) {
      navigate(`/product/${productId}`);
    } else if (productSlug) {
      navigate(`/product/${productSlug}`);
    } else {
      console.warn('Product has no ID or slug:', product);
      // Try using the first field that looks like an ID
      const possibleId = Object.keys(product).find(key => 
        key.toLowerCase().includes('id') && product[key]
      );
      
      if (possibleId) {
        console.log(`Using fallback ID field: ${possibleId} = ${product[possibleId]}`);
        navigate(`/product/${product[possibleId]}`);
      } else {
        alert('Product details not available. Please try again later.');
      }
    }
  };

  // Handle wishlist
  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    // TODO: Implement wishlist functionality
    alert('Wishlist feature coming soon!');
  };

  // Size classes - completely responsive with better proportions
  const sizeClasses = {
    small: 'w-full max-w-xs',
    medium: 'w-full max-w-sm', 
    large: 'w-full max-w-md'
  };

  const imageClasses = {
    small: 'h-48 xs:h-52 sm:h-56 md:h-60 lg:h-64',
    medium: 'h-56 xs:h-60 sm:h-64 md:h-72 lg:h-80 xl:h-88',
    large: 'h-64 xs:h-72 sm:h-80 md:h-96 lg:h-[28rem] xl:h-[32rem] 2xl:h-[36rem]'
  };

  return (
    <div 
      className={`relative group cursor-pointer overflow-hidden rounded-xl shadow-lg hover:shadow-2xl transition-all duration-500 ${sizeClasses[size]} ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleProductClick}
    >
      {/* Product Image - Full height */}
      <div className={`relative ${imageClasses[size]} overflow-hidden`}>
        {getImage() ? (
          <>
            <img
              src={getImage()}
              alt={getName()}
              className={`w-full h-full object-cover transition-transform duration-700 ${isHovered ? 'scale-110' : 'scale-100'}`}
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextElementSibling.style.display = 'flex';
              }}
            />
            <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center" style={{display: 'none'}}>
              <span className="text-gray-500 text-sm">No Image</span>
            </div>
          </>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
            <span className="text-gray-500 text-sm">No Image</span>
          </div>
        )}

        {/* Overlay that appears on hover */}
        <div className={`absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
          
          {/* Top buttons - visible on hover */}
          <div className="absolute top-4 right-4">
            {/* Wishlist Button */}
            {showWishlist && (
              <button
                onClick={handleWishlist}
                className="p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-red-50 transition-all duration-300 transform hover:scale-110"
              >
                <FaHeart className="text-red-500 text-sm" />
              </button>
            )}
          </div>

          {/* Product Info - appears on hover */}
          <div className="absolute bottom-0 left-0 right-0 p-6 transform transition-transform duration-300">
            <div className={`transform ${isHovered ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'} transition-all duration-300 delay-100`}>
              {/* Product Name */}
              <h3 className="text-white font-bold text-lg mb-2 line-clamp-2">
                {getName()}
              </h3>

              {/* Variant Info */}
              {getVariantInfo() && (
                <p className="text-white/90 text-sm mb-3">
                  {getVariantInfo()}
                </p>
              )}

              {/* Price */}
              <div className="flex items-center gap-3 mb-4">
                <span className="text-white text-2xl font-bold">
                  ₹{getPrice()}
                </span>
                {product.originalPrice && product.originalPrice > getPrice() && (
                  <span className="text-white/70 line-through">
                    ₹{product.originalPrice}
                  </span>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                {showAddToCart && (
                  <button
                    onClick={handleAddToCart}
                    disabled={isAddingToCart || isLoading}
                    className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
                      isAddingToCart || isLoading
                        ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                        : 'bg-white text-gray-900 hover:bg-gray-100 hover:scale-105'
                    }`}
                  >
                    {isAddingToCart || isLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-gray-600 border-t-transparent rounded-full animate-spin"></div>
                        Adding...
                      </>
                    ) : (
                      <>
                        <FaShoppingCart className="text-sm" />
                        Add to Cart
                      </>
                    )}
                  </button>
                )}
                
                {/* Quick Add */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAddToCart(e);
                  }}
                  className="p-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
                >
                  <FaShoppingCart className="text-sm" />
                </button>
              </div>

              {/* Stock Info */}
              {getFirstVariant()?.stock !== undefined && (
                <div className="mt-3">
                  <span className={`text-xs ${getFirstVariant().stock > 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {getFirstVariant().stock > 0 ? `${getFirstVariant().stock} in stock` : 'Out of stock'}
                  </span>
                </div>
              )}

              {/* Multiple variants indicator */}
              {product.variants && product.variants.length > 1 && (
                <div className="mt-2">
                  <span className="text-xs text-white/70">
                    {product.variants.length} variants available
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Badge for New/Sale - always visible */}
        {product.isNew && (
          <span className="absolute top-4 left-4 bg-green-500 text-white text-xs px-3 py-1 rounded-full z-10">
            New
          </span>
        )}
        {product.isSale && (
          <span className="absolute top-4 left-4 bg-red-500 text-white text-xs px-3 py-1 rounded-full z-10">
            Sale
          </span>
        )}

        {/* Delivery Badge */}
        {userLocation && (
          <div className="absolute top-4 left-4 z-10">
            {product.isNew || product.isSale ? (
              <span className={`absolute top-8 left-0 ${getDeliveryBadge().color} text-white text-xs px-2 py-1 rounded-full flex items-center gap-1`} title={getDeliveryBadge().tooltip}>
                {React.createElement(getDeliveryBadge().icon, { className: "text-xs" })}
                {getDeliveryBadge().text}
              </span>
            ) : (
              <span className={`${getDeliveryBadge().color} text-white text-xs px-2 py-1 rounded-full flex items-center gap-1`} title={getDeliveryBadge().tooltip}>
                {React.createElement(getDeliveryBadge().icon, { className: "text-xs" })}
                {getDeliveryBadge().text}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
