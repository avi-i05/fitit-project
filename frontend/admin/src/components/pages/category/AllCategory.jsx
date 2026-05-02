import { useEffect, useState } from "react";
import Sidebar from "../../sidebar/Sidebar.jsx";
import Header from "../header/Header";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Pencil, Trash2, Folder, Plus, ChevronRight, Layers, Box, Database } from "lucide-react";

const AllCategories = () => {
  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();

  // FETCH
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
    fetchCategories();
  }, []);

  // DELETE
  const handleDelete = async (id) => {
    if (!confirm("Delete this category?")) return;

    try {
      await fetch(
        `${import.meta.env.VITE_API_URL}/api/v1/categories/${id}`,
        { 
            method: "DELETE",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
        }
      );

      fetchCategories();
    } catch (err) {
      console.log(err);
    }
  };

  // BUILD TREE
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

  // RENDER TREE
  const renderTree = (cats, level = 0) => {
    return cats.map((cat) => (
      <div key={cat._id} className="relative">
        {/* vertical hierarchy line */}
        {level > 0 && (
          <div
            className="absolute left-0 top-0 bottom-0 border-l-2 border-slate-800"
            style={{ marginLeft: `${level * 32 - 16}px` }}
          />
        )}

        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          style={{ marginLeft: `${level * 32}px` }}
          className="flex items-center justify-between bg-slate-800/30 border border-white/5 rounded-2xl px-6 py-4 mb-3 hover:bg-slate-800/50 transition-all group"
        >
          {/* Category */}
          <div className="flex items-center gap-4">
            <div className={`p-2.5 rounded-xl transition-all ${level === 0 ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'bg-slate-800 text-slate-500 group-hover:text-slate-300'}`}>
              <Folder size={18} strokeWidth={2.5} />
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] font-black text-white uppercase tracking-wider">
                {cat.categoryName}
              </span>
              <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">
                Level {level} Node
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => navigate(`/categories/edit/${cat._id}`)}
              className="p-2 bg-slate-800 hover:bg-blue-600 text-slate-400 hover:text-white rounded-lg transition-all"
              title="Edit Node"
            >
              <Pencil size={14} strokeWidth={2.5} />
            </button>
            <button
              onClick={() => handleDelete(cat._id)}
              className="p-2 bg-slate-800 hover:bg-rose-600 text-slate-400 hover:text-white rounded-lg transition-all"
              title="Purge Node"
            >
              <Trash2 size={14} strokeWidth={2.5} />
            </button>
          </div>
        </motion.div>

        {cat.children.length > 0 && renderTree(cat.children, level + 1)}
      </div>
    ));
  };

  return (
    <div className="min-h-screen bg-slate-950 flex font-sans selection:bg-blue-500/30">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="p-8 md:p-12">
          <div className="max-w-5xl mx-auto">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-4xl font-black text-white tracking-tighter uppercase">Category Tree</h1>
                  <span className="px-3 py-1 bg-purple-500/10 text-purple-500 text-[10px] font-black rounded-full border border-purple-500/20 tracking-widest uppercase">
                    {categories.length} Nodes
                  </span>
                </div>
                <p className="text-slate-500 font-medium text-sm uppercase tracking-[0.15em]">Hierarchical management of platform taxonomies</p>
              </div>

              <button
                onClick={() => navigate("/categories/add")}
                className="group flex items-center gap-3 bg-blue-600 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20 active:scale-95"
              >
                <Plus size={18} strokeWidth={3} />
                Deploy New Node
              </button>
            </div>

            {/* Tree Container */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-900/50 backdrop-blur-xl rounded-[3rem] border border-white/5 shadow-2xl p-10"
            >
              {treeData.length === 0 ? (
                <div className="text-center py-24">
                  <div className="bg-slate-800 p-6 rounded-full inline-block mb-6">
                    <Database size={48} className="text-slate-600" />
                  </div>
                  <p className="text-sm font-black text-slate-500 uppercase tracking-widest">No taxonomies registered in system</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {renderTree(treeData)}
                </div>
              )}
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AllCategories;