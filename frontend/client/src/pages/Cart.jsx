import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

export default function Cart() {
  const { cartItems, updateQuantity, removeFromCart, totalPrice, isLoading } = useCart();

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-8">Your Cart</h1>
        
        <div className="text-center py-20">
          <div className="text-6xl mb-4">Shopping Cart</div>
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Your cart is empty</h2>
          <p className="text-gray-500 mb-8">Looks like you haven't added any products to your cart yet.</p>
          <Link 
            to="/nearby-products"
            className="inline-block bg-black text-white px-8 py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">

      <h1 className="text-3xl font-bold mb-8">Your Cart ({cartItems.length} items)</h1>

      <div className="grid md:grid-cols-3 gap-10">

        {/* CART ITEMS */}

        <div className="md:col-span-2 space-y-6">

          {cartItems.map(item => (

            <div
              key={item._id}
              className="flex gap-6 border border-gray-200 p-4 rounded-xl hover:shadow-lg transition-shadow"
            >

              <div className="w-28 h-28 bg-gray-100 rounded-lg flex items-center justify-center">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.productName}
                    className="w-full h-full object-cover rounded-lg"
                  />
                ) : (
                  <div className="text-gray-400 text-center">
                    <div className="text-4xl mb-2">No Image</div>
                    <div className="text-xs">No image available</div>
                  </div>
                )}
              </div>

              <div className="flex-1">

                <h2 className="font-semibold text-lg text-gray-900">
                  {item.productName}
                </h2>

                <p className="text-sm text-gray-500 mb-2">
                  {item.variantInfo}
                </p>

                <p className="font-semibold text-xl text-gray-900 mb-3">
                  Rs.{item.price}
                </p>

                {/* QUANTITY */}

                <div className="flex items-center gap-3 mb-3">

                  <button
                    onClick={() => updateQuantity(item._id, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                    className="w-8 h-8 border border-gray-300 rounded-md flex items-center justify-center hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    -
                  </button>

                  <span className="w-12 text-center font-medium">{item.quantity}</span>

                  <button
                    onClick={() => updateQuantity(item._id, item.quantity + 1)}
                    className="w-8 h-8 border border-gray-300 rounded-md flex items-center justify-center hover:bg-gray-100 transition-colors"
                  >
                    +
                  </button>

                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">
                    Stock: {item.stock} available
                  </span>
                  <button
                    onClick={() => removeFromCart(item._id)}
                    className="text-red-500 text-sm hover:text-red-700 transition-colors"
                  >
                    Remove
                  </button>
                </div>

              </div>

            </div>

          ))}

        </div>


        {/* ORDER SUMMARY */}

        <div className="border border-gray-200 p-6 rounded-xl h-fit bg-gray-50">

          <h2 className="text-xl font-semibold mb-4">
            Order Summary
          </h2>

          <div className="flex justify-between mb-3">
            <span className="text-gray-600">Subtotal ({cartItems.length} items)</span>
            <span className="font-medium">Rs.{totalPrice}</span>
          </div>

          <div className="flex justify-between mb-3">
            <span className="text-gray-600">Delivery</span>
            <span className="font-medium text-green-600">Free</span>
          </div>

          <div className="flex justify-between font-semibold text-lg border-t pt-3">
            <span>Total</span>
            <span>Rs.{totalPrice}</span>
          </div>

          <Link 
            to="/checkout"
            className="block w-full bg-black text-white py-3 rounded-xl mt-6 font-semibold hover:bg-gray-800 transition-colors text-center"
          >
            Proceed to Checkout
          </Link>

          <Link 
            to="/nearby-products"
            className="block w-full text-center text-gray-600 py-3 mt-3 hover:text-gray-800 transition-colors"
          >
            Continue Shopping
          </Link>

        </div>

      </div>

    </div>
  );
}