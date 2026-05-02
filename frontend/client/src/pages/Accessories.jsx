import { Link } from "react-router-dom";

const accessories = [
  {
    id: 1,
    name: "Sports Cap",
    price: 299,
    image: "https://images.unsplash.com/photo-1521369909029-2afed882baee"
  },
  {
    id: 2,
    name: "Leather Belt",
    price: 349,
    image: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf"
  },
  {
    id: 3,
    name: "Stylish Sunglasses",
    price: 499,
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083"
  },
  {
    id: 4,
    name: "Classic Watch",
    price: 1299,
    image: "https://images.unsplash.com/photo-1518546305927-5a555bb7020d"
  },
  {
    id: 5,
    name: "Travel Backpack",
    price: 899,
    image: "https://images.unsplash.com/photo-1509762774605-f07235a08f1f"
  },
  {
    id: 6,
    name: "Leather Wallet",
    price: 399,
    image: "https://images.unsplash.com/photo-1627123424574-724758594e93"
  }
];

export default function Accessories() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-10">

      {/* PAGE TITLE */}
      <h1 className="text-3xl font-bold mb-8">
        Accessories
      </h1>

      {/* PRODUCTS GRID */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">

        {accessories.map((product) => (

          <div
            key={product.id}
            className="border rounded-xl overflow-hidden hover:shadow-lg transition"
          >

            <img
              src={product.image}
              className="w-full h-60 object-cover"
            />

            <div className="p-4">

              <h2 className="font-semibold">
                {product.name}
              </h2>

              <p className="text-gray-600">
                ₹{product.price}
              </p>

              <Link to="/cart">
                <button className="mt-3 w-full bg-black text-white py-2 rounded-lg text-sm">
                  Add to Cart
                </button>
              </Link>

            </div>

          </div>

        ))}

      </div>

    </div>
  );
}