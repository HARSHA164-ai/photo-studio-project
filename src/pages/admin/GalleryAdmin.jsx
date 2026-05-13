import React, { useState } from 'react';
import { SEO } from '../../components/SEO';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Plus, Trash2, X } from 'lucide-react';
import { useGallery, useCategories } from '../../hooks/useFirebase';
import { db } from '../../firebase/firebase';
import { collection, addDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import SmartImage from '../../components/SmartImage';
import ImageUrlHint from '../../components/ImageUrlHint';

const GalleryAdmin = () => {
  const { data: images, loading } = useGallery();
  const { data: categories } = useCategories();
  
  const [activeTab, setActiveTab] = useState("All Photos");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ imageURL: '', categoryId: '', categoryName: '', title: '' });
  const [saving, setSaving] = useState(false);

  const filteredImages = activeTab === "All Photos" 
    ? images 
    : images.filter(img => img.categoryName === activeTab);

  const activeCategories = categories.filter(c => c.isActive);

  const handleCategoryChange = (e) => {
    const catId = e.target.value;
    const catName = activeCategories.find(c => c.id === catId)?.name || '';
    setFormData({ ...formData, categoryId: catId, categoryName: catName });
  };

  const handleAddImage = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await addDoc(collection(db, "gallery"), {
        ...formData,
        featured: false,
        createdAt: serverTimestamp()
      });
      toast.success("Image added to gallery!");
      setIsModalOpen(false);
      setFormData({ imageURL: '', categoryId: '', categoryName: '', title: '' });
    } catch (error) {
      console.error(error);
      toast.error("Failed to add image");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if(window.confirm("Are you sure you want to delete this image?")) {
      try {
        await deleteDoc(doc(db, "gallery", id));
        toast.success("Image deleted");
      } catch (error) {
        toast.error("Failed to delete image");
      }
    }
  };

  return (
    <>
      <SEO title="Gallery | Admin" />
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Gallery Management</h1>
          <p className="text-gray-400">Upload and organize portfolio photos</p>
        </div>
        <Button className="flex items-center gap-2" onClick={() => setIsModalOpen(true)}>
          <Plus size={18} /> Upload Image
        </Button>
      </div>

      <div className="flex gap-4 mb-8 overflow-x-auto pb-2 scrollbar-hide">
        <button 
          onClick={() => setActiveTab("All Photos")}
          className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-colors ${activeTab === "All Photos" ? 'bg-accent text-black' : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'}`}
        >
          All Photos
        </button>
        {activeCategories.map(cat => (
          <button 
            key={cat.id}
            onClick={() => setActiveTab(cat.name)}
            className={`px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-colors ${activeTab === cat.name ? 'bg-accent text-black font-medium' : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'}`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-white">Loading gallery...</div>
      ) : images.length === 0 ? (
        <div className="text-gray-500 text-center py-12 border border-white/5 border-dashed rounded-xl">No images in gallery. Upload your first photo!</div>
      ) : filteredImages.length === 0 ? (
        <div className="text-gray-500 text-center py-12">No images found in this category.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          <AnimatePresence>
            {filteredImages.map((img) => (
              <motion.div 
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                key={img.id} 
                className="group relative aspect-[4/3] sm:aspect-square overflow-hidden bg-black/50 border border-white/5"
              >
                <SmartImage src={img.imageURL} alt={img.title || "Gallery item"} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-3">
                  <div className="flex justify-end">
                    <button onClick={() => handleDelete(img.id)} className="w-8 h-8 rounded-md bg-red-500/20 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div>
                    <span className="text-xs font-medium px-2 py-1 bg-black/50 text-white rounded backdrop-blur-sm">
                      {img.categoryName}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Upload Modal */}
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
                <h3 className="text-xl font-bold text-white">Upload Image</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white"><X size={20} /></button>
              </div>
              <form onSubmit={handleAddImage} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Image URL</label>
                  <Input required value={formData.imageURL} onChange={(e) => setFormData({...formData, imageURL: e.target.value})} placeholder="https://... or Google Drive sharing link" className="bg-black/50 border-white/5" />
                  <ImageUrlHint />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Category</label>
                  <select 
                    required 
                    value={formData.categoryId} 
                    onChange={handleCategoryChange}
                    className="flex h-12 w-full rounded-md border border-white/10 bg-black/50 px-3 py-2 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <option value="" disabled>Select a category</option>
                    {activeCategories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Title (Optional)</label>
                  <Input value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="bg-black/50 border-white/5" />
                </div>
                {formData.imageURL && (
                  <div className="mt-4 aspect-video rounded-lg overflow-hidden bg-black/50 border border-white/5">
                    <SmartImage src={formData.imageURL} alt="Preview" className="w-full h-full object-cover" skeletonClassName="w-full h-full" />
                  </div>
                )}
                <div className="pt-4 flex justify-end gap-3">
                  <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={saving || activeCategories.length === 0}>
                    {saving ? 'Uploading...' : 'Upload Image'}
                  </Button>
                </div>
                {activeCategories.length === 0 && (
                  <p className="text-xs text-red-500 mt-2">You must create an active category first.</p>
                )}
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default GalleryAdmin;
