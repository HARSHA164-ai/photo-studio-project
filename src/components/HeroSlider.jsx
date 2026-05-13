import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { FaInstagram, FaWhatsapp } from 'react-icons/fa';
import { Button } from './Button';
import { useHeroSlides, useSettings } from '../hooks/useFirebase';
import { convertImageUrl } from '../lib/imageUtils';


export const HeroSlider = () => {
  const { data: slides, loading: slidesLoading } = useHeroSlides();
  const { settings, loading: settingsLoading } = useSettings();
  const [current, setCurrent] = useState(0);

  const activeSlides = slides.filter(slide => slide.isVisible);

  useEffect(() => {
    if (activeSlides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % activeSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [activeSlides.length]);

  const nextSlide = () => setCurrent((prev) => (prev + 1) % activeSlides.length);
  const prevSlide = () => setCurrent((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);

  if (slidesLoading || settingsLoading) {
    return (
      <div className="relative h-screen w-full bg-black flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (activeSlides.length === 0) {
    return (
      <div className="relative h-screen w-full bg-black flex items-center justify-center">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: "url(https://images.unsplash.com/photo-1532712938310-34cb3982ef74?q=80&w=2070&auto=format&fit=crop)" }}
        />
        <div className="text-center space-y-4 max-w-4xl px-6 relative z-10">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-lg md:text-xl font-signature tracking-tighter text-white"
          >
            {settings?.studioName ? settings.studioName.toUpperCase() : 'Photo Studio'}
            <span className="text-accent">.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-sm md:text-base text-gray-300"
          >
            {settings?.tagline || 'Premium Cinematic Photography'}
          </motion.p>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="flex justify-center gap-3"
          >
            <Button asChild size="md" variant="primary" className="text-base">
              <Link to="/gallery">View Portfolio</Link>
            </Button>
            <Button asChild size="md" variant="glass" className="text-base">
              <Link to="/contact">Book Session</Link>
            </Button>
          </motion.div>
        </div>
      </div>
    );
  }

  const currentSlide = activeSlides[current];

  const instagramUrl = settings?.instagram || null;
  const whatsappUrl = settings?.whatsapp ? `https://wa.me/${settings.whatsapp}` : null;

  return (
    <div className="relative h-screen w-full overflow-hidden bg-black">
      <AnimatePresence initial={false}>
        <motion.div
          key={current}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-[#050505] z-10" />
          <img
            src={convertImageUrl(currentSlide.imageURL)}
            alt={currentSlide.title}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </motion.div>
      </AnimatePresence>

      {/* Content (moved to bottom-left) */}
      <div className="absolute inset-0 z-20 flex items-end justify-start pb-16">
        <div className="px-6 w-full md:w-2/3 lg:w-1/2">
          <div className="max-w-full">
            <motion.div
              key={`content-${current}`}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 1 }}
            >
              <motion.h1 
                initial={{ opacity: 0, y: 18 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ delay: 0.45, duration: 0.6 }} 
                className="text-3xl md:text-5xl lg:text-6xl tracking-tight text-white"
                style={{ fontFamily: "'Bodoni Moda', serif" }}
              >
                {currentSlide.title}
              </motion.h1>

              {currentSlide.subtitle && (
                <motion.p 
                  initial={{ opacity: 0, y: 18 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  transition={{ delay: 0.6, duration: 0.6 }} 
                  className="text-lg md:text-xl text-gray-300 mb-8 max-w-2xl font-light"
                >
                  {currentSlide.subtitle}
                </motion.p>
              )}

              <div className="flex flex-wrap gap-4">
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85, duration: 0.45 }}>
                  <Button asChild size="lg" variant="primary" className="text-lg px-8 py-3">
                    <Link to="/gallery">View Portfolio</Link>
                  </Button>
                </motion.div>
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.0, duration: 0.45 }}>
                  <Button asChild size="lg" variant="glass" className="text-lg px-8 py-3">
                    <Link to="/contact">Book Session</Link>
                  </Button>
                </motion.div>
              </div>

              {/* Small pager indicators under buttons */}
              <div className="mt-6 flex items-center space-x-3">
                {activeSlides.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrent(idx)}
                    className={`transition-all duration-500 rounded-full ${current === idx ? 'w-12 h-1 bg-accent' : 'w-4 h-1 bg-white/30 hover:bg-white/50'}`}
                  />
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Controls */}
      {activeSlides.length > 1 && (
        <>
          <div className="absolute bottom-10 right-6 z-30">
            {/* Desktop: arrows on left, social icons vertically stacked on right */}
            <div className="hidden md:flex items-center gap-3 md:-translate-y-1">
              <div className="flex space-x-3 items-center">
                <button 
                  onClick={prevSlide} 
                  aria-label="Previous slide"
                  className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-black transition-all duration-300"
                >
                  <ChevronLeft size={14} className="transition-transform hover:-translate-x-1" />
                </button>
                <button 
                  onClick={nextSlide} 
                  aria-label="Next slide"
                  className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-black transition-all duration-300"
                >
                  <ChevronRight size={14} className="transition-transform hover:translate-x-1" />
                </button>
              </div>

              <div className="flex flex-col items-center gap-2 ml-2">
                <a
                  href={instagramUrl || 'https://instagram.com'}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white bg-gradient-to-br from-[#833ab4] via-[#fd1d1d] to-[#fcb045] shadow-lg hover:scale-105 transition-transform"
                >
                  <FaInstagram size={18} />
                </a>
                <a
                  href={whatsappUrl || 'https://wa.me'}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp"
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white bg-[#25D366] shadow-lg hover:scale-105 transition-transform"
                >
                  <FaWhatsapp size={18} />
                </a>
              </div>
            </div>

            {/* Mobile: keep small vertical stack at right */}
            <div className="flex md:hidden flex-col items-center gap-2">
              <a
                href={instagramUrl || 'https://instagram.com'}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="w-10 h-10 rounded-full flex items-center justify-center text-white bg-gradient-to-br from-[#833ab4] via-[#fd1d1d] to-[#fcb045] shadow-lg hover:scale-105 transition-transform"
              >
                <FaInstagram size={18} />
              </a>
              <a
                href={whatsappUrl || 'https://wa.me'}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="w-10 h-10 rounded-full flex items-center justify-center text-white bg-[#25D366] shadow-lg hover:scale-105 transition-transform"
              >
                <FaWhatsapp size={18} />
              </a>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
