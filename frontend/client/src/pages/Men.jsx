import { useState } from "react";

const productsData = [
  { id: 1, name: "Black T-Shirt", price: 799, category: "T-Shirts" },
  { id: 2, name: "Oversized Hoodie", price: 1499, category: "Hoodies" },
  { id: 3, name: "Denim Jacket", price: 1999, category: "Jackets" },
  { id: 4, name: "White T-Shirt", price: 699, category: "T-Shirts" },
  { id: 5, name: "Winter Hoodie", price: 1699, category: "Hoodies" },
  { id: 6, name: "Shoes", price: 1699, category: "Shoes" },
  { id: 7, name: "Shirts", price: 1699, category: "Shirts" },
  { id: 8, name: "Watches", price: 1699, category: "Watches" }
];

const categories = ["All", "T-Shirts", "Hoodies", "Jackets","Shoes","Shirts","Watch"];

const Men = () => {
  const [active, setActive] = useState("All");

  const filteredProducts =
    active === "All"
      ? productsData
      : productsData.filter((item) => item.category === active);

  return (
    <div className="max-w-7xl mx-auto px-6 py-16 text-center">

      {/* Page Heading */}
      <h1 className="relative inline-block text-5xl   font-light text-gray-700 ">
        Men Collection
      </h1>
      <p className="text-gray-500 text-center mt-2">
        Latest men styles delivered within 30 minutes
      </p>

      {/* Filter Buttons */}
      <div className="flex justify-center gap-4 mt-8 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActive(cat)}
            className={`px-4 py-2 rounded cursor-pointer border text-sm transition
              ${
                active === cat
                  ? "bg-black text-white"
                  : "border-gray-300 text-gray-600 hover:bg-gray-100"
              }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mt-12">
        {filteredProducts.map((item) => (
          <div
            key={item.id}
            className="border rounded-lg p-4 hover:shadow-lg transition"
          >
            {/* Dummy Image Box */}
            <div className="h-40 bg-gray-100 rounded mb-4 flex items-center justify-center text-gray-400">
              Image
            </div>

            <h3 className="font-semibold">{item.name}</h3>
            <p className="text-gray-600 mt-1">₹{item.price}</p>

            {/* Delivery Tag */}
            <p className="text-green-600 text-sm mt-2 font-medium">
              ⚡ 30 min delivery
            </p>

            <button className="mt-4 w-full bg-black text-white py-2 rounded hover:bg-gray-800">
              Add to Cart
            </button>
          </div>
        ))}
      </div>

    </div>
  );
};

export default Men;
