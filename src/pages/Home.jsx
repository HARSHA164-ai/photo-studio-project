import React from 'react';
import { SEO } from '../components/SEO';
import { HeroSlider } from '../components/HeroSlider';
import { Card, CardContent } from '../components/Card';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useCategories, useServices, useTestimonials, useSettings } from '../hooks/useFirebase';
import SmartImage from '../components/SmartImage';
import TestimonialsMarquee from '../components/TestimonialsMarquee';
import Counter from '../components/Counter';
import ContactSection from '../components/ContactSection';
import ServiceCard from '../components/ServiceCard';

// Default static stats — can be overridden via Admin Settings (saved to settings stat fields)

// Shared fade-up animation for sections
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.7, ease: [0.16, 1, 0.3, 1] } })
};

const SkeletonCard = ({ className = '' }) => (
  <div className={`rounded-2xl bg-white/5 animate-pulse ${className}`} />
);

// Local fallback services for the Home preview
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

const Home = () => {
  const { data: categories, loading: catLoading } = useCategories();
  const { data: services, loading: svcLoading } = useServices();
  const { data: testimonials, loading: testLoading } = useTestimonials();
  const { settings } = useSettings();

  const activeCategories = categories.filter(c => c.isActive);
  const featuredServices = services.filter(s => s.isFeatured);
  // Prepare preview: show all services when available, otherwise fallbacks; limit to 3 items
  const displayServices = svcLoading ? [] : (Array.isArray(services) && services.length > 0 ? services : fallbackServices);
  const previewServices = displayServices.slice(0, 3);

  return (
    <>
      <SEO />
      <HeroSlider />

      {/* Stats */}
      <section className="py-20 bg-[#0a0a0a] border-y border-white/5">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: 'Happy Clients', value: settings?.statClients || '500+' },
              { label: 'Events Covered', value: settings?.statEvents || '300+' },
              { label: 'Awards Won', value: settings?.statAwards || '15' },
              { label: 'Years Experience', value: settings?.statYears || '8' }
            ].map((stat, index) => (
              <motion.div
                key={index}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                custom={index}
                viewport={{ once: true }}
                className="text-center"
              >
                <Counter value={stat.value} suffix={String(stat.value).includes('+') ? '+' : ''} />
                <div className="text-sm uppercase tracking-wider text-gray-400">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-24 bg-[#050505]">
        <div className="container mx-auto px-6">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="mb-16 text-center"
          >
            <h2 className="text-4xl font-bold text-white mb-4">Our Expertise</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">We specialize in a variety of photography styles to capture every milestone of your life.</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {catLoading
              ? Array(4).fill(0).map((_, i) => <SkeletonCard key={i} className="aspect-[3/4]" />)
              : activeCategories.length === 0
              ? <div className="col-span-4 text-center text-gray-500 py-12 border border-white/5 border-dashed rounded-xl">No categories yet. Add them via the Admin Panel!</div>
              : activeCategories.map((cat, index) => (
                  <motion.div
                    key={cat.id}
                    variants={fadeUp}
                    initial="hidden"
                    whileInView="show"
                    custom={index}
                    viewport={{ once: true }}
                    className="group relative overflow-hidden rounded-2xl aspect-[3/4] cursor-pointer"
                  >
                    <Link to={`/gallery?category=${encodeURIComponent(cat.name)}`} className="block w-full h-full">
                      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors z-10" />
                      <SmartImage
                        src={cat.coverImage}
                        alt={cat.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        skeletonClassName="w-full h-full"
                      />
                      <div className="absolute bottom-0 left-0 p-6 z-20 w-full bg-gradient-to-t from-black/90 to-transparent">
                        <h3 className="text-2xl font-semibold text-white">{cat.name}</h3>
                        {cat.description && <p className="text-sm text-gray-300 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">{cat.description}</p>}
                      </div>
                    </Link>
                  </motion.div>
                ))}
          </div>
        </div>
      </section>

      {/* Featured Services */}
      {(svcLoading || previewServices.length > 0) && (
        <section className="py-24 bg-[#0a0a0a] border-y border-white/5">
          <div className="container mx-auto px-6">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="mb-16 text-center"
            >
              <h2 className="text-4xl font-bold text-white mb-4">Premium Packages</h2>
              <p className="text-gray-400 max-w-2xl mx-auto">Choose from our curated cinematic packages designed to perfectly capture your moments.</p>
            </motion.div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {svcLoading
                ? Array(3).fill(0).map((_, i) => <SkeletonCard key={i} className="h-64" />)
                : previewServices.map((service, index) => (
                    <ServiceCard key={service.id} service={service} index={index} />
                  ))}
            </div>
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="mt-10 text-center"
            >
              <Link to="/services" className="text-accent hover:underline font-medium">View All Packages →</Link>
            </motion.div>
          </div>
        </section>
      )}

      {/* Testimonials — Auto-scroll Marquee */}
      {(testLoading || testimonials.length > 0) && (
        <section className="py-24 bg-[#050505]">
          <div className="container mx-auto px-6 mb-14">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="text-center"
            >
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
                Voices of Trust <span className="text-accent">.</span>
              </h2>
              <p className="text-gray-400 max-w-2xl mx-auto leading-relaxed">
                Real stories from clients who trusted us with their{' '}
                <span className="text-accent">most precious</span> memories.
              </p>
              {/* Accent divider */}
              <div className="w-16 h-0.5 bg-accent mx-auto mt-6" />
            </motion.div>
          </div>

          {testLoading ? (
            <div className="flex gap-6 px-6 overflow-hidden">
              {Array(4).fill(0).map((_, i) => <div key={i} className="w-80 shrink-0 h-48 rounded-2xl bg-white/5 animate-pulse" />)}
            </div>
          ) : (
            <TestimonialsMarquee testimonials={testimonials} />
          )}
        </section>
      )}

      {/* CTA removed per request */}

      {/* Contact Section (embedded on Home) */}
      <ContactSection compact />
    </>
  );
};

export default Home;
