import React, { useState } from 'react';
import { SEO } from '../../components/SEO';
import { Card, CardContent } from '../../components/Card';
import { Button } from '../../components/Button';
import { 
  Users, 
  Image as ImageIcon, 
  MessageSquare, 
  Briefcase, 
  Home as HomeIcon,
  Sparkles
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { db } from '../../firebase/firebase';
import { collection, addDoc, setDoc, doc, serverTimestamp, getDocs } from 'firebase/firestore';
import { useInquiries, useGallery, useServices, useCategories } from '../../hooks/useFirebase';
import { seedHeroSlides, seedCategories, seedGallery, seedServices, seedTestimonials, seedSettings } from '../../lib/seedData';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { data: inquiries } = useInquiries();
  const { data: gallery } = useGallery();
  const { data: services } = useServices();
  const { data: categories } = useCategories();
  const [seeding, setSeeding] = useState(false);
  const [seeded, setSeeded] = useState(false);

  const newInquiries = inquiries.filter(i => i.status === 'new').length;

  const statCards = [
    { title: "Total Inquiries", value: inquiries.length || 0, icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
    { title: "Gallery Photos", value: gallery.length || 0, icon: ImageIcon, color: "text-purple-500", bg: "bg-purple-500/10" },
    { title: "New Messages", value: newInquiries, icon: MessageSquare, color: "text-green-500", bg: "bg-green-500/10" },
    { title: "Active Services", value: services.length || 0, icon: Briefcase, color: "text-accent", bg: "bg-accent/10" },
  ];

  const handleSeedData = async () => {
    if (!window.confirm("This will populate your Firebase with demo content (slides, categories, gallery, services, testimonials, settings). Proceed?")) return;

    setSeeding(true);
    try {
      // 1. Settings
      await setDoc(doc(db, "settings", "global"), { ...seedSettings });

      // 2. Hero Slides
      for (const slide of seedHeroSlides) {
        await addDoc(collection(db, "heroSlides"), { ...slide, createdAt: serverTimestamp() });
      }

      // 3. Categories
      const catRefs = {};
      for (const cat of seedCategories) {
        const ref = await addDoc(collection(db, "categories"), { ...cat, createdAt: serverTimestamp() });
        catRefs[cat.slug] = { id: ref.id, name: cat.name };
      }

      // 4. Gallery (link categoryId to categories we just created)
      for (const img of seedGallery) {
        const catRef = catRefs[img.categorySlug];
        await addDoc(collection(db, "gallery"), {
          ...img,
          categoryId: catRef?.id || '',
          createdAt: serverTimestamp()
        });
      }

      // 5. Services
      for (const svc of seedServices) {
        await addDoc(collection(db, "services"), { ...svc, createdAt: serverTimestamp() });
      }

      // 6. Testimonials
      for (const t of seedTestimonials) {
        await addDoc(collection(db, "testimonials"), { ...t, createdAt: serverTimestamp() });
      }

      toast.success("✅ Demo content loaded! Your site is now fully populated.");
      setSeeded(true);
    } catch (error) {
      console.error("Seeding failed:", error);
      toast.error("Something went wrong. Check console for details.");
    } finally {
      setSeeding(false);
    }
  };

  const recentInquiries = inquiries.slice(0, 4);

  return (
    <>
      <SEO title="Dashboard Overview | Admin" />
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Dashboard Overview</h1>
          <p className="text-gray-400">Welcome back to the Sahasra Console. Here's what's happening today.</p>
        </div>

        {/* (Removed duplicate Home button here — header already provides Home) */}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {statCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="bg-[#111] border-white/5">
                <CardContent className="p-6 flex items-center space-x-4">
                  <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${stat.bg} ${stat.color}`}>
                    <Icon size={24} />
                  </div>
                  <div>
                    <div className="text-sm text-gray-400 font-medium">{stat.title}</div>
                    <div className="text-2xl font-bold text-white">{stat.value}</div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Inquiries */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold text-white">Recent Inquiries</h2>
          <Card className="bg-[#111] border-white/5 overflow-hidden">
            {recentInquiries.length === 0 ? (
              <div className="p-8 text-center text-gray-500 text-sm">
                No inquiries yet. They'll appear here once clients submit the contact form.
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {recentInquiries.map((inq, i) => (
                  <div key={inq.id} className="p-4 hover:bg-white/5 transition-colors flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-white font-medium mb-1 truncate">{inq.name} — {inq.shootType}</div>
                      <div className="text-sm text-gray-400">Event: {inq.eventDate || 'TBD'}</div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      {inq.status === 'new' && (
                        <span className="px-2 py-0.5 bg-accent/20 text-accent text-[10px] font-bold uppercase rounded">New</span>
                      )}
                      <div className="text-xs text-gray-600">
                        {inq.timestamp?.toDate ? inq.timestamp.toDate().toLocaleDateString() : 'Recent'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Quick Stats */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-white">Quick Stats</h2>
          <Card className="bg-[#111] border-white/5">
            <CardContent className="p-6 space-y-4">
              {[
                { label: "Firebase Auth", status: "Online", color: "text-green-500", dot: "bg-green-500" },
                { label: "Firestore DB", status: "Online", color: "text-green-500", dot: "bg-green-500" },
                { label: "Hero Slides", status: "Active", color: "text-accent", dot: "bg-accent" },
                { label: "Gallery Items", status: `${gallery.length} Photos`, color: "text-purple-400", dot: "bg-purple-400" },
                { label: "Categories", status: `${categories.length} Active`, color: "text-blue-400", dot: "bg-blue-400" },
              ].map((item, i) => (
                <div key={i} className="flex justify-between items-center py-1 border-b border-white/5 last:border-0">
                  <span className="text-gray-400 text-sm">{item.label}</span>
                  <span className={`${item.color} text-sm font-medium flex items-center gap-2`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${item.dot}`} />
                    {item.status}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Google Drive Tip */}
          <Card className="bg-accent/5 border-accent/20">
            <CardContent className="p-5">
              <h3 className="text-white font-semibold text-sm mb-2 flex items-center gap-2">
                <Sparkles size={14} className="text-accent" /> Google Drive Images
              </h3>
              <p className="text-gray-400 text-xs leading-relaxed">
                You can paste Google Drive sharing links directly in any image URL field.
                They'll be auto-converted to embeddable URLs.
              </p>
              <div className="mt-3 p-2 bg-black/50 rounded text-[10px] text-gray-500 font-mono break-all">
                drive.google.com/file/d/<span className="text-accent">FILE_ID</span>/view
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
