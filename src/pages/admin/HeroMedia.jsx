import React, { useState } from 'react';
import { SEO } from '../../components/SEO';
import { Card, CardContent } from '../../components/Card';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Image as ImageIcon, Plus, Trash2, GripVertical, X } from 'lucide-react';
import { useHeroSlides } from '../../hooks/useFirebase';
import { db } from '../../firebase/firebase';
import { collection, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import SmartImage from '../../components/SmartImage';
import ImageUrlHint from '../../components/ImageUrlHint';

const HeroMedia = () => {
  const { data: slides, loading } = useHeroSlides();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ title: '', subtitle: '', imageURL: '', order: 0 });
  const [saving, setSaving] = useState(false);

  const handleAddSlide = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await addDoc(collection(db, "heroSlides"), {
        ...formData,
        isVisible: true,
        order: Number(formData.order) || 0,
        createdAt: serverTimestamp()
      });
      toast.success("Slide added successfully!");
      setIsModalOpen(false);
      setFormData({ title: '', subtitle: '', imageURL: '', order: 0 });
    } catch (error) {
      console.error(error);
      toast.error("Failed to add slide.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleVisibility = async (id, currentStatus) => {
    try {
      await updateDoc(doc(db, "heroSlides", id), { isVisible: !currentStatus });
      toast.success(currentStatus ? "Slide hidden" : "Slide visible");
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async (id) => {
    if(window.confirm("Are you sure you want to delete this slide?")) {
      try {
        await deleteDoc(doc(db, "heroSlides", id));
        toast.success("Slide deleted");
      } catch (error) {
        toast.error("Failed to delete slide");
      }
    }
  };

  return (
    <>
      <SEO title="Hero Media | Admin" />
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Hero Media</h1>
          <p className="text-gray-400">Manage the main homepage slider</p>
        </div>
        <Button className="flex items-center gap-2" onClick={() => setIsModalOpen(true)}>
          <Plus size={18} /> Add Slide
        </Button>
      </div>

      {loading ? (
        <div className="text-white">Loading slides...</div>
      ) : slides.length === 0 ? (
        <div className="text-gray-500 text-center py-12 border border-white/5 border-dashed rounded-xl">No slides found. Add one above!</div>
      ) : (
        <div className="space-y-4">
          {slides.map((slide) => (
            <Card key={slide.id} className={`bg-[#111] border-white/5 ${!slide.isVisible && 'opacity-50'}`}>
              <CardContent className="p-4 flex flex-col md:flex-row items-center gap-6">
                <div className="hidden md:block cursor-move text-gray-600 hover:text-white transition-colors">
                  <GripVertical size={24} />
                </div>
                <div className="w-full md:w-48 h-32 md:h-24 rounded-lg overflow-hidden shrink-0 relative group bg-black/50">
                  {slide.imageURL ? (
                    <SmartImage src={slide.imageURL} alt={slide.title} className="w-full h-full object-cover" skeletonClassName="w-full h-full" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-600"><ImageIcon /></div>
                  )}
                </div>
                <div className="flex-1 w-full space-y-1">
                  <div className="font-bold text-white">{slide.title || 'Untitled Slide'}</div>
                  <div className="text-sm text-gray-400 line-clamp-1">{slide.subtitle}</div>
                  <div className="text-xs text-accent">Order: {slide.order}</div>
                </div>
                <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end md:px-4 mt-4 md:mt-0">
                  <label className="flex items-center cursor-pointer">
                    <div className="relative">
                      <input type="checkbox" className="sr-only" checked={slide.isVisible} onChange={() => handleToggleVisibility(slide.id, slide.isVisible)} />
                      <div className={`block w-10 h-6 rounded-full ${slide.isVisible ? 'bg-accent' : 'bg-gray-600'}`}></div>
                      <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition transform ${slide.isVisible ? 'translate-x-4' : ''}`}></div>
                    </div>
                    <div className="ml-3 text-sm font-medium text-gray-400">
                      {slide.isVisible ? 'Visible' : 'Hidden'}
                    </div>
                  </label>
                  <button onClick={() => handleDelete(slide.id)} className="w-10 h-10 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 flex items-center justify-center transition-colors">
                    <Trash2 size={18} />
                  </button>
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
              className="bg-[#111] border border-white/10 rounded-2xl w-full max-w-lg overflow-hidden"
            >
              <div className="flex justify-between items-center p-6 border-b border-white/5">
                <h3 className="text-xl font-bold text-white">Add New Slide</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white"><X size={20} /></button>
              </div>
              <form onSubmit={handleAddSlide} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Image URL</label>
                  <Input required value={formData.imageURL} onChange={(e) => setFormData({...formData, imageURL: e.target.value})} placeholder="https://images.unsplash.com/... or Google Drive link" className="bg-black/50 border-white/5" />
                  <ImageUrlHint />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Title</label>
                  <Input required value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} placeholder="Cinematic Weddings" className="bg-black/50 border-white/5" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Subtitle</label>
                  <Input value={formData.subtitle} onChange={(e) => setFormData({...formData, subtitle: e.target.value})} placeholder="Capturing moments..." className="bg-black/50 border-white/5" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Display Order</label>
                  <Input type="number" required value={formData.order} onChange={(e) => setFormData({...formData, order: e.target.value})} placeholder="0" className="bg-black/50 border-white/5" />
                </div>
                <div className="pt-4 flex justify-end gap-3">
                  <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Add Slide'}</Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default HeroMedia;
