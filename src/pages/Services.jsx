import React from 'react';
import { SEO } from '../components/SEO';
import { motion } from 'framer-motion';
import { Card, CardContent } from '../components/Card';
import { Button } from '../components/Button';
import { Link } from 'react-router-dom';
import { Camera, Video, Film, Stars, Users, Baby, Box, CheckCircle } from 'lucide-react';
import { useServices } from '../hooks/useFirebase';
import ServiceCard from '../components/ServiceCard';

// Static fallback services
const fallbackServices = [
  {
    id: 'fallback-1',
    icon: 'Film',
    title: "Cinematic Wedding",
    price: "From $2,500",
    desc: "Full day coverage, 2 cinematographers, drone footage, and a 5-minute cinematic highlight reel.",
    features: ["Pre-wedding consult", "10 hrs coverage", "4K Video", "Drone Aerials"]
  },
  {
    id: 'fallback-2',
    icon: 'Stars',
    title: "Premium Pre-Wedding",
    price: "From $1,200",
    desc: "A stylized outdoor or studio shoot to tell the story of how you fell in love.",
    features: ["2 Locations", "4 hrs coverage", "50 Edited Photos", "Concept Styling"]
  },
  {
    id: 'fallback-3',
    icon: 'Baby',
    title: "Baby & Maternity",
    price: "From $800",
    desc: "Gentle and beautiful sessions capturing the glow of pregnancy and the innocence of newborns.",
    features: ["Studio or Home", "Props Included", "20 Edited Photos", "2 hrs coverage"]
  }
];

 

const Services = () => {
  const { data: services, loading } = useServices();

  const displayServices = (Array.isArray(services) && services.length > 0) ? services : (loading ? [] : fallbackServices);

  return (
    <>
      <SEO title="Services | Sahasra Photo Factory" />

      <div className="pt-32 pb-20 container mx-auto px-6">
        <div className="text-center mb-16">
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-4xl md:text-5xl font-bold text-white mb-4"
          >
            Premium Packages
          </motion.h1>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-gray-400 max-w-2xl mx-auto"
          >
            Choose from our curated cinematic packages designed to perfectly capture your moments.
          </motion.p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className="h-80 rounded-2xl bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayServices.map((service, index) => (
              <ServiceCard key={service.id} service={service} index={index} />
            ))}
          </div>
        )}

        {!loading && (!Array.isArray(services) || services.length === 0) && (
          <p className="text-center text-gray-600 text-sm mt-4">(Showing placeholder packages. Add real ones via the Admin Panel.)</p>
        )}
      </div>
    </>
  );
};

export default Services;
