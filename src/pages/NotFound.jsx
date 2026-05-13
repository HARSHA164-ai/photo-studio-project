import React from 'react';
import { SEO } from '../components/SEO';
import { Button } from '../components/Button';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const NotFound = () => {
  return (
    <>
      <SEO title="404 - Not Found | Sahasra Photo Factory" />
      <div className="min-h-screen flex flex-col items-center justify-center text-white p-6 relative overflow-hidden bg-background">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-accent/20 via-background to-background pointer-events-none" />
        <motion.h1 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="text-[12rem] font-bold leading-none tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-white/20"
        >
          404
        </motion.h1>
        <motion.h2 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-2xl md:text-4xl font-semibold mt-4 mb-8 text-accent"
        >
          Page Not Found
        </motion.h2>
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <Button asChild size="lg">
            <Link to="/">Return to Home</Link>
          </Button>
        </motion.div>
      </div>
    </>
  );
};

export default NotFound;
