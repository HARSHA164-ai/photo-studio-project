import React, { useState } from 'react';
import { SEO } from '../../components/SEO';
import { Card, CardContent } from '../../components/Card';
import { Button } from '../../components/Button';
import { Input, Textarea } from '../../components/Input';
import { Plus, Trash2, Star, X } from 'lucide-react';
import { useTestimonials } from '../../hooks/useFirebase';
import { db } from '../../firebase/firebase';
import { collection, addDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

const Testimonials = () => {
  const { data: reviews, loading } = useTestimonials();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ clientName: '', serviceType: '', rating: 5, review: '' });
  const [saving, setSaving] = useState(false);

  const handleAddReview = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await addDoc(collection(db, "testimonials"), {
        clientName: formData.clientName,
        serviceType: formData.serviceType,
        rating: Number(formData.rating),
        review: formData.review,
        createdAt: serverTimestamp()
      });
      toast.success("Review added!");
      setIsModalOpen(false);
      setFormData({ clientName: '', serviceType: '', rating: 5, review: '' });
    } catch (error) {
      console.error(error);
      toast.error("Failed to add review");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if(window.confirm("Are you sure you want to delete this review?")) {
      try {
        await deleteDoc(doc(db, "testimonials", id));
        toast.success("Review deleted");
      } catch (error) {
        toast.error("Failed to delete review");
      }
    }
  };

  return (
    <>
      <SEO title="Testimonials | Admin" />
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Client Testimonials</h1>
          <p className="text-gray-400">Manage reviews displayed on your site</p>
        </div>
        <Button className="flex items-center gap-2" onClick={() => setIsModalOpen(true)}>
          <Plus size={18} /> Add Review
        </Button>
      </div>

      {loading ? (
        <div className="text-white">Loading reviews...</div>
      ) : reviews.length === 0 ? (
        <div className="text-gray-500 text-center py-12 border border-white/5 border-dashed rounded-xl">No reviews yet. Add your first client testimonial!</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reviews.map((rev) => (
            <Card key={rev.id} className="bg-[#111] border-white/5">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex text-accent mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={16} fill={i < rev.rating ? "currentColor" : "none"} className={i >= rev.rating ? "text-gray-600" : ""} />
                      ))}
                    </div>
                    <h3 className="text-lg font-bold text-white">{rev.clientName}</h3>
                    <p className="text-xs text-accent uppercase tracking-wider">{rev.serviceType}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleDelete(rev.id)} className="w-8 h-8 rounded-md bg-red-500/10 text-red-500 flex items-center justify-center hover:bg-red-500/20 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <p className="text-gray-400 text-sm leading-relaxed italic">"{rev.review}"</p>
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
                <h3 className="text-xl font-bold text-white">Add Review</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white"><X size={20} /></button>
              </div>
              <form onSubmit={handleAddReview} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Client Name</label>
                    <Input required value={formData.clientName} onChange={(e) => setFormData({...formData, clientName: e.target.value})} placeholder="John Doe" className="bg-black/50 border-white/5" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Service Type</label>
                    <Input required value={formData.serviceType} onChange={(e) => setFormData({...formData, serviceType: e.target.value})} placeholder="Wedding" className="bg-black/50 border-white/5" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Rating (1-5)</label>
                  <Input type="number" min="1" max="5" required value={formData.rating} onChange={(e) => setFormData({...formData, rating: e.target.value})} className="bg-black/50 border-white/5" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Review Text</label>
                  <Textarea required value={formData.review} onChange={(e) => setFormData({...formData, review: e.target.value})} className="bg-black/50 border-white/5 min-h-[100px]" placeholder="The photos were amazing..." />
                </div>
                <div className="pt-4 flex justify-end gap-3">
                  <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Add Review'}</Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Testimonials;
