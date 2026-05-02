import { Link } from "react-router-dom";

const womenProducts = [
  {
    id: 1,
    name: "Denim Jacket",
    price: 599,
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea"
  },
  {
    id: 2,
    name: "Summer Dress",
    price: 699,
    image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d"
  },
  {
    id: 3,
    name: "Women Hoodie",
    price: 899,
    image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2"
  },
  {
    id: 4,
    name: "Casual Top",
    price: 449,
    image: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c"
  },
  {
    id: 5,
    name: "Stylish Blazer",
    price: 1199,
    image: "https://images.unsplash.com/photo-1581044777550-4cfa60707c03"
  },
  {
    id: 6,
    name: "Women Shirt",
    price: 549,
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab"
  }
];

export default function Women() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-10">

      {/* PAGE TITLE */}

      <h1 className="text-3xl font-bold mb-8">
        Women Collection
      </h1>

      {/* PRODUCT GRID */}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">

        {womenProducts.map((product) => (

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