import React from 'react';
import { SEO } from '../components/SEO';
import { motion } from 'framer-motion';
import { Card, CardContent } from '../components/Card';
import { Camera, Heart, Star, Shield } from 'lucide-react';
import { useSettings } from '../hooks/useFirebase';

const values = [
  { icon: Camera, title: "Cinematic Vision", desc: "We don't just take photos; we craft cinematic narratives." },
  { icon: Heart, title: "Passion Driven", desc: "Every click is fueled by our love for storytelling." },
  { icon: Star, title: "Premium Quality", desc: "Delivering only the highest standard of visual art." },
  { icon: Shield, title: "Reliability", desc: "Professional service you can trust on your biggest days." }
];

const About = () => {
  const { settings } = useSettings();
  const studioName = settings?.studioName || 'Photo Studiook';
  const aboutText = settings?.aboutText;

  return (
    <>
      <SEO title="About Us | Photo Studiook" />

      {/* Hero Banner */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 bg-black border-b border-white/10">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1542038784456-1ea8e935640e?q=80&w=2070&auto=format&fit=crop"
            alt="Studio Setup"
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
        </div>
        <div className="container mx-auto px-6 relative z-10">
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-5xl md:text-7xl font-bold text-white mb-6"
          >
            The Art of <br /><span className="text-accent">Storytelling</span>
          </motion.h1>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-6">
          <div className="flex flex-col lg:flex-row gap-16 items-center">
            <div className="w-full lg:w-1/2">
              <motion.img
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                src="https://img.freepik.com/premium-photo/working-table-photographer-close-up_93675-56340.jpg"
                alt="Photographer working"
                className="rounded-2xl border border-white/10 shadow-[0_0_30px_rgba(255,136,0,0.1)] grayscale hover:grayscale-0 transition-all duration-500"
              />
            </div>
            <div className="w-full lg:w-1/2">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Who We Are</h2>
              <div className="space-y-4 text-gray-400 text-lg leading-relaxed">
                <p>
                  Founded with a passion for capturing the profound moments of life, <span className="text-accent font-semibold">{studioName}</span> has grown into a premier cinematic photography studio.
                </p>
                <p>
                  {aboutText || 'We believe that every couple, every family, and every individual has a unique story waiting to be told. Our mission is to document these narratives with an artistic and cinematic approach, turning fleeting moments into timeless masterpieces.'}
                </p>
                <p>
                  Our team consists of award-winning photographers and cinematographers who blend technical expertise with a deep emotional understanding of the events we cover.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-20 bg-[#0a0a0a] border-y border-white/5">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white">Our Core Values</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="h-full bg-[#111] border-white/5 hover:border-accent/50 transition-colors">
                    <CardContent className="p-8 text-center flex flex-col items-center">
                      <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mb-6 text-accent">
                        <Icon size={32} />
                      </div>
                      <h3 className="text-xl font-semibold text-white mb-3">{item.title}</h3>
                      <p className="text-gray-400">{item.desc}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
};

export default About;
