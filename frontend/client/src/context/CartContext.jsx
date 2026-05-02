import React, { createContext, useContext, useReducer, useEffect } from 'react';

// Cart context
const CartContext = createContext();

// Initial state
const initialState = {
  cartItems: [],
  totalItems: 0,
  totalPrice: 0,
  isLoading: false,
  error: null
};

// Cart reducer
const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_TO_CART':
      return {
        ...state,
        cartItems: [...state.cartItems, action.payload],
        totalItems: state.totalItems + action.payload.quantity,
        totalPrice: state.totalPrice + (action.payload.price * action.payload.quantity),
        isLoading: false,
        error: null
      };

    case 'REMOVE_FROM_CART':
      const itemToRemove = state.cartItems.find(item => item._id === action.payload);
      if (itemToRemove) {
        return {
          ...state,
          cartItems: state.cartItems.filter(item => item._id !== action.payload),
          totalItems: state.totalItems - itemToRemove.quantity,
          totalPrice: state.totalPrice - (itemToRemove.price * itemToRemove.quantity),
          isLoading: false,
          error: null
        };
      }
      return state;

    case 'UPDATE_QUANTITY':
      const itemToUpdate = state.cartItems.find(item => item._id === action.payload.cartItemId);
      if (itemToUpdate) {
        const quantityDiff = action.payload.newQuantity - itemToUpdate.quantity;
        return {
          ...state,
          cartItems: state.cartItems.map(item =>
            item._id === action.payload.cartItemId
              ? { ...item, quantity: action.payload.newQuantity }
              : item
          ),
          totalItems: state.totalItems + quantityDiff,
          totalPrice: state.totalPrice + (itemToUpdate.price * quantityDiff),
          isLoading: false,
          error: null
        };
      }
      return state;

    case 'CLEAR_CART':
      return {
        ...state,
        cartItems: [],
        totalItems: 0,
        totalPrice: 0,
        isLoading: false,
        error: null
      };

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload
      };

    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        isLoading: false
      };

    case 'LOAD_CART':
      return {
        ...state,
        cartItems: action.payload.cartItems || [],
        totalItems: action.payload.totalItems || 0,
        totalPrice: action.payload.totalPrice || 0,
        isLoading: false,
        error: null
      };

    default:
      return state;
  }
};

// Cart provider component
export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        const cartData = JSON.parse(savedCart);
        dispatch({ type: 'LOAD_CART', payload: cartData });
      } catch (error) {
        console.error('Error loading cart from localStorage:', error);
      }
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify({
      cartItems: state.cartItems,
      totalItems: state.totalItems,
      totalPrice: state.totalPrice
    }));
  }, [state.cartItems, state.totalItems, state.totalPrice]);

  // Add to cart function
  const addToCart = async (product, variant, quantity = 1) => {
    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      // Check if item already exists in cart
      const existingItem = state.cartItems.find(
        item => item.productId === product._id && item.variantId === variant._id
      );

      if (existingItem) {
        // Update quantity if item exists
        dispatch({
          type: 'UPDATE_QUANTITY',
          payload: {
            cartItemId: existingItem._id,
            newQuantity: existingItem.quantity + quantity
          }
        });
      } else {
        // Add new item to cart
        console.log('Adding product to cart:', product);
        console.log('Product seller info:', product.productSeller, product.seller);
        
        const cartItem = {
          _id: `${product._id}-${variant._id}`, // Unique ID for cart item
          productId: product._id,
          variantId: variant._id,
          productName: product.productName || product.name,
          variantInfo: `${variant.size || 'One Size'} | ${variant.color || 'Default'}`,
          price: variant.price,
          quantity: quantity,
          image: variant.images?.[0] || product.variants?.[0]?.images?.[0],
          slug: product.slug,
          stock: variant.stock,
          sellerId: product.productSeller?._id || product.productSeller || product.seller?._id || product.seller,
          seller: product.productSeller || product.seller
        };

        console.log('Created cart item:', cartItem);

        dispatch({ type: 'ADD_TO_CART', payload: cartItem });
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  };

  // Remove from cart function
  const removeFromCart = (cartItemId) => {
    dispatch({ type: 'REMOVE_FROM_CART', payload: cartItemId });
  };

  // Update quantity function
  const updateQuantity = (cartItemId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(cartItemId);
    } else {
      dispatch({
        type: 'UPDATE_QUANTITY',
        payload: {
          cartItemId,
          newQuantity
        }
      });
    }
  };

  // Clear cart function
  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
  };

  const value = {
    ...state,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

// Custom hook to use cart context
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export default CartContext;
