import { Link } from "react-router-dom";

const newArrivals = [
  {
    id: 1,
    name: "Denim Jacket",
    price: 599,
    category: "Women",
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea"
  },
  {
    id: 2,
    name: "Men Hoodie",
    price: 799,
    category: "Men",
    image: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990"
  },
  {
    id: 3,
    name: "Casual T-Shirt",
    price: 399,
    category: "Men",
    image: "https://images.unsplash.com/photo-1520975928316-56f6d1b24b0f"
  },
  {
    id: 4,
    name: "Summer Dress",
    price: 699,
    category: "Women",
    image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d"
  },
  {
    id: 5,
    name: "Sports Cap",
    price: 299,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1521369909029-2afed882baee"
  },
  {
    id: 6,
    name: "Leather Belt",
    price: 349,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf"
  },
  {
    id: 7,
    name: "Women Hoodie",
    price: 899,
    category: "Women",
    image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2"
  },
  {
    id: 8,
    name: "Men Casual Shirt",
    price: 549,
    category: "Men",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab"
  }
];

export default function NewArrivals() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-10">

      {/* PAGE TITLE */}

      <h1 className="text-3xl font-bold mb-8">
        New Arrivals
      </h1>

      {/* PRODUCT GRID */}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">

        {newArrivals.map((product) => (

          <div
            key={product.id}
            className="border rounded-xl overflow-hidden hover:shadow-lg transition"
          >

            <img
              src={product.image}
              className="w-full h-60 object-cover"
            />

            <div className="p-4">

              <p className="text-sm text-gray-500">
                {product.category}
              </p>

              <h2 className="font-semibold">
                {product.name}
              </h2>

              <p className="font-bold mt-1">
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