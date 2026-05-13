import React, { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { useMotionValue, useSpring } from 'framer-motion';

const Counter = ({ value = 0, suffix = '', className = '' }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px' });
  const motion = useMotionValue(0);
  const spring = useSpring(motion, { stiffness: 90, damping: 20 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const unsubscribe = spring.on('change', (v) => setDisplay(Math.round(v)));
    return () => unsubscribe();
  }, [spring]);

  useEffect(() => {
    if (inView) {
      const numeric = typeof value === 'string' ? parseInt(value.replace(/[^0-9]/g, '') || '0', 10) : Number(value || 0);
      motion.set(0);
      motion.set(numeric);
    }
  }, [inView, value, motion]);

  return (
    <div ref={ref} className={`text-center ${className}`}>
      <div className="text-4xl md:text-5xl font-bold text-accent mb-2">{display}{suffix}</div>
    </div>
  );
};

export default Counter;
