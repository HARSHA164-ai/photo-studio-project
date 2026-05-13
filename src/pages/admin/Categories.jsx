import React, { useState } from 'react';
import { SEO } from '../../components/SEO';
import { Card, CardContent } from '../../components/Card';
import { Button } from '../../components/Button';
import { Input, Textarea } from '../../components/Input';
import { Plus, Trash2, Folder, X, Image as ImageIcon } from 'lucide-react';
import { useCategories } from '../../hooks/useFirebase';
import { db } from '../../firebase/firebase';
import { collection, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import SmartImage from '../../components/SmartImage';
import ImageUrlHint from '../../components/ImageUrlHint';

const Categories = () => {
  const { data: categories, loading } = useCategories();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', slug: '', description: '', coverImage: '' });
  const [saving, setSaving] = useState(false);

  // Auto generate slug from name
  const handleNameChange = (e) => {
    const name = e.target.value;
    setFormData({ 
      ...formData, 
      name, 
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') 
    });
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await addDoc(collection(db, "categories"), {
        ...formData,
        isActive: true,
        createdAt: serverTimestamp()
      });
      toast.success("Category created!");
      setIsModalOpen(false);
      setFormData({ name: '', slug: '', description: '', coverImage: '' });
    } catch (error) {
      console.error(error);
      toast.error("Failed to create category");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      await updateDoc(doc(db, "categories", id), { isActive: !currentStatus });
      toast.success("Status updated");
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async (id) => {
    if(window.confirm("Delete this category? This does not delete the photos inside it, but they will be orphaned.")) {
      try {
        await deleteDoc(doc(db, "categories", id));
        toast.success("Category deleted");
      } catch (error) {
        toast.error("Failed to delete");
      }
    }
  };

  return (
    <>
      <SEO title="Categories | Admin" />
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Categories</h1>
          <p className="text-gray-400">Manage portfolio groupings</p>
        </div>
        <Button className="flex items-center gap-2" onClick={() => setIsModalOpen(true)}>
          <Plus size={18} /> Add Category
        </Button>
      </div>

      {loading ? (
        <div className="text-white">Loading categories...</div>
      ) : categories.length === 0 ? (
        <div className="text-gray-500 text-center py-12 border border-white/5 border-dashed rounded-xl">No categories found. Create one to organize your gallery.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <Card key={cat.id} className={`bg-[#111] border-white/5 ${!cat.isActive && 'opacity-60'}`}>
              <CardContent className="p-0">
                {cat.coverImage ? (
                  <div className="h-32 w-full overflow-hidden rounded-t-2xl relative">
                     <div className="absolute inset-0 bg-black/40 z-10" />
                     <SmartImage src={cat.coverImage} alt={cat.name} className="w-full h-full object-cover" skeletonClassName="w-full h-full" />
                     <div className="absolute top-4 right-4 z-20">
                        <button onClick={() => handleDelete(cat.id)} className="w-8 h-8 rounded-md bg-red-500/80 text-white flex items-center justify-center hover:bg-red-500 transition-colors backdrop-blur-md">
                          <Trash2 size={14} />
                        </button>
                     </div>
                  </div>
                ) : (
                  <div className="h-32 w-full bg-white/5 rounded-t-2xl flex items-center justify-center relative">
                    <ImageIcon className="text-gray-600" size={32} />
                    <div className="absolute top-4 right-4">
                        <button onClick={() => handleDelete(cat.id)} className="w-8 h-8 rounded-md bg-red-500/20 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors backdrop-blur-md">
                          <Trash2 size={14} />
                        </button>
                     </div>
                  </div>
                )}
                
                <div className="p-6">
                  <h3 className="text-xl font-bold text-white mb-1">{cat.name}</h3>
                  <p className="text-sm text-gray-500 mb-4">/{cat.slug}</p>
                  
                  <div className="flex justify-between items-center border-t border-white/5 pt-4 mt-4">
                    <label className="flex items-center cursor-pointer">
                      <div className="relative">
                        <input type="checkbox" className="sr-only" checked={cat.isActive} onChange={() => handleToggleStatus(cat.id, cat.isActive)} />
                        <div className={`block w-8 h-5 rounded-full ${cat.isActive ? 'bg-accent' : 'bg-gray-600'}`}></div>
                        <div className={`dot absolute left-1 top-1 bg-white w-3 h-3 rounded-full transition transform ${cat.isActive ? 'translate-x-3' : ''}`}></div>
                      </div>
                      <span className="ml-2 text-xs font-medium text-gray-400">{cat.isActive ? 'Active' : 'Hidden'}</span>
                    </label>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#111] border border-white/10 rounded-2xl w-full max-w-md overflow-hidden"
            >
              <div className="flex justify-between items-center p-6 border-b border-white/5">
                <h3 className="text-xl font-bold text-white">New Category</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white"><X size={20} /></button>
              </div>
              <form onSubmit={handleAddCategory} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Category Name</label>
                  <Input required value={formData.name} onChange={handleNameChange} placeholder="Weddings" className="bg-black/50 border-white/5" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">URL Slug</label>
                  <Input required value={formData.slug} onChange={(e) => setFormData({...formData, slug: e.target.value})} className="bg-black/50 border-white/5 text-gray-400" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Cover Image URL</label>
                  <Input required value={formData.coverImage} onChange={(e) => setFormData({...formData, coverImage: e.target.value})} placeholder="https://... or Google Drive sharing link" className="bg-black/50 border-white/5" />
                  <ImageUrlHint />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Description (Optional)</label>
                  <Textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="bg-black/50 border-white/5 min-h-[80px]" />
                </div>
                <div className="pt-4 flex justify-end gap-3">
                  <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Create'}</Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Categories;
