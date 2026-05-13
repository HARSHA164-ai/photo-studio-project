import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../lib/utils';

export const Button = React.forwardRef(({ className, variant = 'primary', size = 'default', children, ...props }, ref) => {
  const baseStyles = "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-50 disabled:pointer-events-none ring-offset-background";
  
  const variants = {
    primary: "bg-accent text-black hover:bg-orange-500 shadow-[0_0_15px_rgba(255,136,0,0.5)] hover:shadow-[0_0_25px_rgba(255,136,0,0.7)]",
    secondary: "bg-white/10 text-white hover:bg-white/20 border border-white/10 backdrop-blur-sm",
    glass: "bg-white/5 text-white hover:bg-white/10 border border-white/10 backdrop-blur-sm",
    outline: "border border-accent text-accent hover:bg-accent/10",
    ghost: "hover:bg-white/10 hover:text-white text-gray-300",
  };

  const sizes = {
    default: "h-10 py-2 px-4",
    sm: "h-9 px-3 rounded-md",
    lg: "h-12 px-8 rounded-md text-lg",
    icon: "h-10 w-10",
  };

  return (
    <motion.button
      ref={ref}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    >
      {children}
    </motion.button>
  );
});
Button.displayName = "Button";
