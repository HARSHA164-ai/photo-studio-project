import React, { useState } from 'react';
import { SEO } from '../components/SEO';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ZoomIn } from 'lucide-react';
import { useGallery, useCategories } from '../hooks/useFirebase';
import { useSearchParams } from 'react-router-dom';
import SmartImage from '../components/SmartImage';
import { convertImageUrl } from '../lib/imageUtils';

/* ─── Gallery Item — 3D Tilt + Orange Glow Hover ─── */
const GalleryItem = ({ img, onClick }) => {
  const [tilt, setTilt] = React.useState({ x: 0, y: 0 });
  const ref = React.useRef(null);

  const handleMouseMove = (e) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 12;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -12;
    setTilt({ x, y });
  };

  return (
    <motion.div
      ref={ref}
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.3 }}
      className="relative cursor-pointer break-inside-avoid overflow-hidden group mb-1"
      style={{ perspective: 800, transformStyle: 'preserve-3d' }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      onClick={onClick}
      whileHover={{ boxShadow: '0 0 0 1.5px rgba(255,136,0,0.6), 0 8px 40px rgba(255,136,0,0.18)' }}
    >
      <motion.div
        animate={{ rotateY: tilt.x, rotateX: tilt.y, scale: 1 }}
        whileHover={{ scale: 1.02 }}
        transition={{ type: 'spring', stiffness: 200, damping: 18 }}
        className="w-full h-full"
      >
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-400 z-10 flex flex-col justify-between p-4">
          <div className="flex justify-end">
            <div className="w-9 h-9 rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center backdrop-blur-sm">
              <ZoomIn size={16} className="text-accent" />
            </div>
          </div>
          {img.categoryName && (
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-accent">{img.categoryName}</span>
              {img.title && <p className="text-white text-sm font-semibold mt-0.5">{img.title}</p>}
            </div>
          )}
        </div>

        {/* Image */}
        <SmartImage
          src={img.imageURL}
          alt={img.title || img.categoryName || 'Gallery photo'}
          className="w-full block h-auto object-cover transition-transform duration-700 group-hover:scale-110"
          skeletonClassName="w-full min-h-[200px]"
        />
      </motion.div>
    </motion.div>
  );
};

/* ─── Main Gallery ─── */
const Gallery = () => {
  const { data: images, loading: imagesLoading } = useGallery();
  const { data: categories, loading: catLoading } = useCategories();
  const [searchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState(
    searchParams.get('category') ? decodeURIComponent(searchParams.get('category')) : "All"
  );
  const [selectedImage, setSelectedImage] = useState(null);

  const activeCategories = categories.filter(c => c.isActive);

  const filteredImages = activeCategory === "All"
    ? images
    : images.filter(img => img.categoryName === activeCategory);

  const loading = imagesLoading || catLoading;

  return (
    <>
      <SEO title="Portfolio | Photo Studiook" />

      <div className="pt-32 pb-20 container mx-auto px-6 min-h-screen">
        <div className="text-center mb-12">
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-4xl md:text-5xl font-bold text-white mb-6"
          >
            Our Portfolio
          </motion.h1>

          {/* Filters */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="flex flex-wrap justify-center gap-3"
          >
            <button
              onClick={() => setActiveCategory("All")}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-colors ${activeCategory === "All" ? 'bg-accent text-black' : 'bg-white/5 text-gray-300 hover:bg-white/10'}`}
            >
              All
            </button>
            {catLoading
              ? Array(4).fill(0).map((_, i) => <div key={i} className="w-28 h-8 rounded-full bg-white/5 animate-pulse" />)
              : activeCategories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.name)}
                    className={`px-6 py-2 rounded-full text-sm font-medium transition-colors ${activeCategory === cat.name ? 'bg-accent text-black' : 'bg-white/5 text-gray-300 hover:bg-white/10'}`}
                  >
                    {cat.name}
                  </button>
                ))}
          </motion.div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-0 space-y-0 [column-gap:4px] bg-black">
              {Array(8).fill(0).map((_, i) => (
                <div key={i} className="break-inside-avoid bg-white/5 animate-pulse" style={{ height: `${200 + (i % 3) * 80}px` }} />
              ))}
            </div>
        ) : filteredImages.length === 0 ? (
          <div className="text-gray-500 text-center py-24 border border-white/5 border-dashed rounded-xl">
            <p className="text-lg">No photos in this category yet.</p>
            <p className="text-sm mt-2">Add images via the Admin Dashboard.</p>
          </div>
        ) : (
          <motion.div layout className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-0 space-y-0 [column-gap:4px] bg-black">
            <AnimatePresence>
              {filteredImages.map((img) => (
                <GalleryItem key={img.id} img={img} onClick={() => setSelectedImage(img)} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/97 p-4 backdrop-blur-md"
            onClick={() => setSelectedImage(null)}
          >
            <button
              className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors z-[110]"
              onClick={() => setSelectedImage(null)}
            >
              <X size={20} />
            </button>
            {(selectedImage.title || selectedImage.categoryName) && (
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-[110] text-center">
                {selectedImage.title && <p className="text-white font-medium">{selectedImage.title}</p>}
                {selectedImage.categoryName && <p className="text-accent text-sm">{selectedImage.categoryName}</p>}
              </div>
            )}
            <motion.img
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              src={convertImageUrl(selectedImage.imageURL)}
              alt={selectedImage.title || 'Preview'}
              className="max-w-full max-h-[85vh] object-contain shadow-2xl"
              referrerPolicy="no-referrer"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Gallery;
