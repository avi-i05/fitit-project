import { useEffect, useState } from "react";
import Sidebar from "../../sidebar/Sidebar";

const AddCategory = () => {
  const [categories, setCategories] = useState([]);

  const [formData, setFormData] = useState({
    categoryName: "",
    parentCategory: ""
  });

  // ================= FETCH CATEGORIES =================
  const fetchCategories = async () => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/v1/categories/get/all`,
        {
          credentials: "include"
        }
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
    const loadCategories = async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/api/v1/categories/get/all`,
          {
            credentials: "include"
          }
        );

        const result = await res.json();

        if (result.success) {
          setCategories(result.data);
        }
      } catch (err) {
        console.log(err);
      }
    };

    loadCategories();
  }, []);

  // ================= BUILD TREE =================
  const buildTree = (list) => {
    const map = {};
    const roots = [];

    list.forEach((cat) => {
      map[cat._id] = { ...cat, children: [] };
    });

    list.forEach((cat) => {
      if (cat.parentCategory) {
        map[cat.parentCategory]?.children.push(map[cat._id]);
      } else {
        roots.push(map[cat._id]);
      }
    });

    return roots;
  };

  const treeData = buildTree(categories);

  // ================= RENDER OPTIONS =================
  const renderOptions = (cats, level = 0) =>
    cats.flatMap((cat) => [
      <option key={cat._id} value={cat._id}>
        {"—".repeat(level)} {cat.categoryName}
      </option>,
      ...(cat.children?.length
        ? renderOptions(cat.children, level + 1)
        : [])
    ]);

  // ================= HANDLE CHANGE =================
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // ================= CREATE CATEGORY =================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/v1/categories/create/with/subcategories`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(formData)
        }
      );

      const result = await res.json();

      if (result.success) {
        alert("Category created successfully");

        setFormData({
          categoryName: "",
          parentCategory: ""
        });

        fetchCategories();
      }
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="min-h-screen bg-black flex font-sans selection:bg-[#f87171]/30">
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1  px-8 py-10">
        <div className="max-w-xl mx-auto bg-slate-900/50 backdrop-blur-xl p-10 rounded-[2rem] border border-white/5 shadow-2xl">

          <h1 className="text-3xl font-black text-white mb-8 uppercase tracking-wider">
            Add Category
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Category Name */}
            <div>
              <label className="block mb-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                Category Name
              </label>

              <input
                type="text"
                name="categoryName"
                value={formData.categoryName}
                onChange={handleChange}
                placeholder="Enter category name"
                className="w-full bg-slate-800 border border-white/5 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-[#f87171] focus:ring-2 focus:ring-[#f87171]/20 transition-all"
                required
              />
            </div>

            {/* Parent Category */}
            <div>
              <label className="block mb-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                Parent Category
              </label>

              <select
                name="parentCategory"
                value={formData.parentCategory}
                onChange={handleChange}
                className="w-full bg-slate-800 border border-white/5 text-white rounded-xl px-4 py-3 focus:outline-none focus:blue-600 focus:ring-2 focus:ring-blue-600/20 transition-all"
              >
                <option value="">None (Main Category)</option>
                {renderOptions(treeData)}
              </select>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-3 rounded-xl font-black uppercase tracking-widest text-xs hover:bg-blue-700transition-all shadow-lg shadow-blue-500/20 active:scale-95"
            >
              Create Category
            </button>

          </form>
        </div>
      </div>
    </div>
  );
};

export default AddCategory;