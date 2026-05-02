import { useEffect, useState } from "react";
import Sidebar from "../../sidebar/Sidebar.jsx";
import { useNavigate, useParams } from "react-router-dom";

const EditCategory = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [categories, setCategories] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [parentCategory, setParentCategory] = useState("");

  // ================= FETCH CATEGORY =================
  const fetchCategory = async () => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/v1/categories/${id}`
      );

      const result = await res.json();

      if (result.success) {
        setCategoryName(result.data.categoryName);
        setParentCategory(result.data.parentCategory || "");
      }
    } catch (err) {
      console.log(err);
    }
  };

  // ================= FETCH ALL CATEGORIES =================
  const fetchCategories = async () => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/v1/categories/get/all`
      );

      const result = await res.json();

      if (result.success) {
        setCategories(result.data);
      }
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchCategory();
    fetchCategories();
  }, []);

  // ================= UPDATE CATEGORY =================
  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/v1/categories/${id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            categoryName,
            parentCategory,
          }),
        }
      );

      const result = await res.json();

      if (result.success) {
        alert("Category updated successfully");
        navigate("/categories");
      }
    } catch (err) {
      console.log(err);
    }
  };

  return (
  <div className="min-h-screen bg-black flex font-sans selection:bg-[#f87171]/30">
    <Sidebar />

    <div className="flex-1 px-8 py-10">
      <div className="max-w-xl mx-auto">

        {/* Title */}
        <h1 className="text-3xl font-black text-white mb-8 uppercase tracking-wider">
          Edit Category
        </h1>

        {/* Form */}
        <form
          onSubmit={handleUpdate}
          className="bg-slate-900/50 backdrop-blur-xl border border-white/5 rounded-[2rem] p-8 shadow-2xl space-y-6"
        >

          {/* Category Name */}
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-widest">
              Category Name
            </label>

            <input
              type="text"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              className="w-full bg-slate-800 border border-white/5 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-[#f87171] focus:ring-2 focus:ring-[#f87171]/20 transition-all"
              placeholder="Enter category name"
              required
            />
          </div>

          {/* Parent Category */}
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-widest">
              Parent Category
            </label>

            <select
              value={parentCategory}
              onChange={(e) => setParentCategory(e.target.value)}
              className="w-full bg-slate-800 border border-white/5 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-[#f87171] focus:ring-2 focus:ring-[#f87171]/20 transition-all"
            >
              <option value="">None</option>

              {categories.map((cat) => (
                cat._id !== id && (
                  <option key={cat._id} value={cat._id}>
                    {cat.categoryName}
                  </option>
                )
              ))}
            </select>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-4">

            <button
              type="button"
              onClick={() => navigate("/categories")}
              className="px-6 py-3 rounded-xl text-slate-300 bg-slate-800 hover:bg-slate-700 transition-all text-xs font-bold uppercase tracking-widest"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-8 py-3 rounded-xl bg-blue-600 text-white font-black uppercase tracking-widest text-xs hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 active:scale-95"
            >
              Update Category
            </button>

          </div>

        </form>
      </div>
    </div>
  </div>
);
};

export default EditCategory;