import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

const TestimonialsMarquee = ({ testimonials = [] }) => {
  const [paused, setPaused] = useState(false);

  if (!testimonials || testimonials.length === 0) return null;

  // Triple for seamless infinite scroll
  const items = [...testimonials, ...testimonials, ...testimonials];
  const duration = testimonials.length * 8;

  return (
    <div
      className="overflow-hidden relative w-full"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Left fade */}
      <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-[#050505] to-transparent z-10 pointer-events-none" />
      {/* Right fade */}
      <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-[#050505] to-transparent z-10 pointer-events-none" />

      <motion.div
        className="flex gap-6 py-4"
        animate={{ x: paused ? undefined : ['0%', '-33.33%'] }}
        transition={{
          duration,
          ease: 'linear',
          repeat: Infinity,
        }}
        style={{ width: `${items.length * 380}px` }}
      >
        {items.map((review, i) => (
          <TestimonialCard key={`${review.id || i}-${i}`} review={review} index={i} />
        ))}
      </motion.div>
    </div>
  );
};

const TestimonialCard = ({ review, index }) => {
  const [hovered, setHovered] = useState(false);
  const cardNum = String((index % 9) + 1).padStart(2, '0');

  return (
    <motion.div
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      animate={{
        scale: hovered ? 1.04 : 1,
        y: hovered ? -6 : 0,
      }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="relative w-[340px] shrink-0 select-none"
    >
      {/* Outer glow ring on hover */}
      <div
        className={`absolute -inset-px rounded-2xl transition-all duration-500 pointer-events-none ${
          hovered
            ? 'bg-gradient-to-br from-accent/60 via-accent/20 to-transparent opacity-100'
            : 'opacity-0'
        }`}
      />

      <div
        className={`relative bg-[#0f0f0f] rounded-2xl p-6 overflow-hidden transition-all duration-500 border ${
          hovered ? 'border-accent/50 shadow-[0_0_30px_rgba(255,136,0,0.15)]' : 'border-white/6'
        }`}
      >
        {/* Big watermark number */}
        <div className="absolute right-4 top-2 text-[80px] font-black text-white/[0.03] leading-none select-none pointer-events-none">
          {cardNum}
        </div>

        {/* Stars */}
        <div className="flex text-accent mb-4">
          {[...Array(5)].map((_, si) => (
            <Star
              key={si}
              size={14}
              fill={si < (review.rating || 5) ? 'currentColor' : 'none'}
              className={si >= (review.rating || 5) ? 'text-gray-700' : ''}
            />
          ))}
        </div>

        {/* Review text */}
        <p className="text-gray-300 text-sm leading-relaxed italic mb-6 min-h-[72px] line-clamp-4">
          "{review.review}"
        </p>

        {/* Divider line */}
        <div className={`h-px w-10 mb-4 transition-all duration-500 ${hovered ? 'bg-accent w-16' : 'bg-white/10'}`} />

        {/* Client */}
        <div>
          <div className="text-white font-bold text-sm uppercase tracking-wider">{review.clientName}</div>
          <div className="text-accent text-[10px] uppercase tracking-[0.2em] mt-1">{review.serviceType}</div>
        </div>
      </div>
    </motion.div>
  );
};

export default TestimonialsMarquee;
