import React, { useState, useMemo, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Phone, Mail, Send, User, Hash, Camera, CalendarDays, MessageSquare, CheckCircle } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { db } from '../firebase/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useSettings, useServices } from '../hooks/useFirebase';
import toast from 'react-hot-toast';

const CineField = ({ label, icon: Icon, children, className = '' }) => (
  <div className={`space-y-1.5 ${className}`}>
    <label className="block text-[10px] font-bold tracking-[0.2em] text-gray-500 uppercase">
      {label}
    </label>
    <div className="relative group">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-accent transition-colors z-10">
        <Icon size={15} />
      </div>
      {children}
    </div>
  </div>
);

const inputCls = `
  w-full h-12 pl-10 pr-4 rounded-xl
  bg-[#0d0d0d] border border-white/8
  text-white text-sm placeholder:text-gray-600
  focus:outline-none focus:border-accent/60 focus:ring-1 focus:ring-accent/30
  transition-all duration-300
`.trim();

const selectCls = `${inputCls} appearance-none cursor-pointer`;

const InfoItem = ({ icon: Icon, label, value, sub }) => (
  <div className="flex items-start gap-4">
    <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center text-accent shrink-0 mt-0.5">
      <Icon size={18} />
    </div>
    <div>
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-0.5">{label}</p>
      <p className="text-white text-sm font-medium">{value}</p>
      {sub && <p className="text-gray-500 text-xs mt-0.5">{sub}</p>}
    </div>
  </div>
);

const ContactSection = ({ compact = false }) => {
  const { settings } = useSettings();
  const [formData, setFormData] = useState({ name: '', phone: '', shootType: '', serviceId: '', eventDate: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const { data: services } = useServices();
  const location = useLocation();
  // selected keys: parent -> `${i}`, subfeature -> `${i}-${j}`
  const [selectedFeatures, setSelectedFeatures] = useState(() => new Set());

  useEffect(() => {
    try {
      // Read selections from URL query first, then from location.state fallback.
      const params = new URLSearchParams(location?.search || '');
      const qService = params.get('serviceId');
      const qSel = params.get('sel');

      if (qService) {
        setFormData(fd => ({ ...fd, serviceId: qService }));
        setSelectedFeatures(new Set(qSel ? qSel.split(',').filter(Boolean) : []));
        return;
      }

      const nav = location && location.state;
      if (nav && nav.serviceId) {
        setFormData(fd => ({ ...fd, serviceId: nav.serviceId }));
        setSelectedFeatures(new Set(Array.isArray(nav.selectedFeatures) ? nav.selectedFeatures : []));
        return;
      }

      // no nav info -> try sessionStorage fallback, else clear selections
      const saved = (() => {
        try { return JSON.parse(sessionStorage.getItem('booking_pref') || 'null'); } catch (e) { return null; }
      })();
      if (saved && saved.serviceId) {
        setFormData(fd => ({ ...fd, serviceId: saved.serviceId }));
        setSelectedFeatures(new Set(Array.isArray(saved.selectedFeatures) ? saved.selectedFeatures : []));
      } else {
        setSelectedFeatures(new Set());
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Error pre-filling contact selections:', err);
      setSelectedFeatures(new Set());
    }
  }, [location]);

  const activeService = useMemo(() => {
    if (!formData.serviceId || !Array.isArray(services)) return null;
    return services.find(s => s.id === formData.serviceId) || null;
  }, [formData.serviceId, services]);

  const parseFeaturePrice = (f) => {
    if (!f) return 0;
    if (typeof f === 'object') {
      const p = f.price;
      if (typeof p === 'number') return p;
      if (typeof p === 'string') return Number(String(p).replace(/[^0-9.]/g, '')) || 0;
      return 0;
    }
    if (typeof f === 'string') {
      const m = f.match(/\|\s*([0-9,.]+)/) || f.match(/([0-9,.]+)\s*$/);
      if (m) return Number(m[1].replace(/,/g, '')) || 0;
      return 0;
    }
    return 0;
  };

  const featuresList = Array.isArray(activeService?.features) ? activeService.features : [];

  const featuresTotal = useMemo(() => {
    let sum = 0;
    featuresList.forEach((f, i) => {
      if (selectedFeatures.has(String(i))) sum += parseFeaturePrice(f);
      if (f && typeof f === 'object' && Array.isArray(f.subfeatures)) {
        f.subfeatures.forEach((sf, j) => {
          if (selectedFeatures.has(`${i}-${j}`)) sum += parseFeaturePrice(sf);
        });
      }
    });
    return sum;
  }, [selectedFeatures, featuresList]);

  const toggleFeature = (key) => {
    setSelectedFeatures(prev => {
      const next = new Set(prev);
      // subfeature
      if (String(key).includes('-')) {
        const [pi] = String(key).split('-');
        if (next.has(key)) {
          next.delete(key);
        } else {
          next.add(key);
          next.add(String(pi));
        }
      } else {
        // parent
        const i = String(key);
        const f = featuresList[Number(i)];
        const subs = (f && typeof f === 'object' && Array.isArray(f.subfeatures)) ? f.subfeatures : [];
        if (next.has(i)) {
          next.delete(i);
          subs.forEach((_, j) => next.delete(`${i}-${j}`));
        } else {
          next.add(i);
          subs.forEach((_, j) => next.add(`${i}-${j}`));
        }
      }
      return next;
    });
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const waNumber = settings?.whatsapp || '919876543210';
    const serviceTitle = activeService?.title || activeService?.name || '';

    const selectedRows = [];
    featuresList.forEach((f, i) => {
      const parentSelected = selectedFeatures.has(String(i));
      const parentName = (typeof f === 'string') ? f : (f.name || '');
      const parentPrice = parseFeaturePrice(f);
      if (parentSelected) selectedRows.push(`- ${parentName}${parentPrice ? ` (₹${parentPrice})` : ''}`);
      if (f && typeof f === 'object' && Array.isArray(f.subfeatures)) {
        f.subfeatures.forEach((sf, j) => {
          if (selectedFeatures.has(`${i}-${j}`)) {
            const sname = sf.name || '';
            const sprice = parseFeaturePrice(sf);
            selectedRows.push(`- ${sname}${sprice ? ` (₹${sprice})` : ''}`);
          }
        });
      }
    });
    const selectedFeaturesText = selectedRows.join('\n');

    const waMessage =
      `📸 *New Booking Inquiry — ${settings?.studioName || 'Studio'}*\n\n` +
      `👤 *Name:* ${formData.name}\n` +
      `📞 *Phone:* ${formData.phone}\n` +
      `🎬 *Shoot Type:* ${formData.shootType}\n` +
      (serviceTitle ? `📦 *Package:* ${serviceTitle}\n` : '') +
      (selectedFeaturesText ? `🔧 *Selected Features:*\n${selectedFeaturesText}\n` : '') +
      (featuresTotal ? `💰 *Features Total:* ₹${featuresTotal}\n` : '') +
      `📅 *Event Date:* ${formData.eventDate}\n\n` +
      `💬 *Message:*\n${formData.message}`;

    try {
      await addDoc(collection(db, 'inquiries'), {
        ...formData,
        packageTitle: serviceTitle,
        selectedFeatures: featuresList.flatMap((f, i) => {
          const rows = [];
          if (selectedFeatures.has(String(i))) rows.push({ name: (typeof f === 'string') ? f : (f.name || ''), price: parseFeaturePrice(f) });
          if (f && typeof f === 'object' && Array.isArray(f.subfeatures)) {
            f.subfeatures.forEach((sf, j) => {
              if (selectedFeatures.has(`${i}-${j}`)) rows.push({ name: sf.name || '', price: parseFeaturePrice(sf) });
            });
          }
          return rows;
        }),
        featuresTotal,
        timestamp: serverTimestamp(),
        status: 'new',
      });

      window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(waMessage)}`, '_blank');

      setSent(true);
      setFormData({ name: '', phone: '', shootType: '', serviceId: '', eventDate: '', message: '' });
      setSelectedFeatures(new Set());
      toast.success('Opening WhatsApp with your inquiry!');
      setTimeout(() => setSent(false), 6000);
    } catch (err) {
      console.error(err);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="contact" className={`pt-12 pb-12 ${compact ? '' : 'pt-28 pb-24 bg-[#050505]'}`}>
      <div className="container mx-auto px-6 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <p className="text-xs font-bold tracking-[0.3em] text-accent uppercase mb-4">Book A Session</p>
          <h2 className="text-5xl md:text-6xl font-bold text-white mb-4 tracking-tight">
            Let's Create<br />
            <span className="text-accent">Something Beautiful</span>
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">Drop us your details and we'll connect on WhatsApp instantly.</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            className="lg:col-span-2 space-y-4"
          >
            <div className="bg-[#0d0d0d] border border-white/8 rounded-2xl p-7 space-y-7">
              <InfoItem icon={MapPin} label="Our Studio" value={settings?.address || 'Film Nagar, Hyderabad'} />
              <InfoItem icon={Phone} label="Phone" value={settings?.phone || '+91 98765 43210'} sub="Mon–Sat, 9am – 7pm" />
              <InfoItem icon={Mail} label="Email" value={settings?.email || 'hello@sahasraphotofactory.com'} />
            </div>

            <a
              href={settings?.whatsapp ? `https://wa.me/${settings.whatsapp}` : 'https://wa.me'}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center gap-4 bg-[#0d0d0d] border border-[#25D366]/20 hover:border-[#25D366]/60 rounded-2xl p-5 transition-all duration-300 hover:bg-[#25D366]/5"
            >
              <div className="w-12 h-12 rounded-xl bg-[#25D366]/10 group-hover:bg-[#25D366]/20 flex items-center justify-center text-[#25D366] transition-colors shrink-0">
                <FaWhatsapp size={24} />
              </div>
              <div>
                <p className="text-white font-semibold text-sm">Quick Chat on WhatsApp</p>
                <p className="text-gray-500 text-xs mt-0.5">Replies within minutes</p>
              </div>
              <div className="ml-auto text-[#25D366] opacity-0 group-hover:opacity-100 transition-opacity">→</div>
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25 }}
            className="lg:col-span-3"
          >
            <div className="bg-[#0d0d0d] border border-white/8 rounded-2xl p-8">
              <AnimatePresence mode="wait">
                {sent ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="flex flex-col items-center justify-center py-16 text-center"
                  >
                    <div className="w-20 h-20 rounded-full bg-[#25D366]/10 flex items-center justify-center mb-5 text-[#25D366]">
                      <CheckCircle size={40} />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">Inquiry Deployed!</h3>
                    <p className="text-gray-400 text-sm max-w-xs">Your message is saved & WhatsApp should have opened. We'll respond shortly.</p>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit}
                    className="space-y-5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <CineField label="Full Identity" icon={User}>
                        <input name="name" required value={formData.name} onChange={handleChange} placeholder="Your Name" className={inputCls} />
                      </CineField>
                      <CineField label="Quick Contact" icon={Hash}>
                        <input name="phone" required type="tel" value={formData.phone} onChange={handleChange} placeholder="10-Digit Phone Number" className={inputCls} />
                      </CineField>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <CineField label="Select Shoot Type" icon={Camera}>
                        <select name="shootType" required value={formData.shootType} onChange={handleChange} className={selectCls}>
                          <option value="" disabled>Select shoot type</option>
                          <option value="Wedding Cinematic">Wedding Cinematic</option>
                          <option value="Pre-Wedding">Pre-Wedding</option>
                          <option value="Traditional Photography">Traditional Photography</option>
                          <option value="Baby & Maternity">Baby & Maternity</option>
                          <option value="Event Coverage">Event Coverage</option>
                          <option value="Portrait">Portrait</option>
                          <option value="Other">Other</option>
                        </select>
                      </CineField>

                      <CineField label="Choose Package" icon={Camera}>
                        <select name="serviceId" value={formData.serviceId} onChange={handleChange} className={selectCls}>
                          <option value="">Select a package (optional)</option>
                          {Array.isArray(services) && services.map(s => (
                            <option key={s.id} value={s.id}>{s.title || s.name || 'Untitled'}</option>
                          ))}
                        </select>
                      </CineField>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <CineField label="Target Date" icon={CalendarDays}>
                        <input name="eventDate" type="date" required value={formData.eventDate} onChange={handleChange} className={inputCls} style={{ colorScheme: 'dark' }} />
                      </CineField>
                    </div>

                    {activeService && featuresList.length > 0 && (
                      <div className="bg-[#0d0d0d] border border-white/6 rounded-xl p-4 mt-4">
                        <div className="text-sm text-gray-400 mb-3">Select Add-on Features for <span className="text-white font-semibold">{activeService.title || activeService.name}</span></div>
                        <ul className="space-y-2">
                          {featuresList.map((f, i) => {
                            const name = (typeof f === 'string') ? f : (f.name || '');
                            const price = parseFeaturePrice(f);
                            const subs = (f && typeof f === 'object' && Array.isArray(f.subfeatures)) ? f.subfeatures : [];
                            return (
                              <li key={i}>
                                <div className="flex items-center justify-between">
                                  <label className="flex items-center gap-3">
                                    <input type="checkbox" checked={selectedFeatures.has(String(i))} onChange={() => toggleFeature(String(i))} className="w-4 h-4 accent-accent" />
                                    <span className="text-gray-200 text-sm">{name}</span>
                                  </label>
                                  <div className="text-accent text-sm">{price ? `₹${price}` : ''}</div>
                                </div>
                                {subs.length > 0 && (
                                  <ul className="pl-6 mt-2 space-y-2">
                                    {subs.map((sf, j) => (
                                      <li key={j} className="flex items-center justify-between">
                                        <label className="flex items-center gap-3">
                                          <input type="checkbox" checked={selectedFeatures.has(`${i}-${j}`)} onChange={() => toggleFeature(`${i}-${j}`)} className="w-4 h-4 accent-accent" />
                                          <span className="text-gray-200 text-sm">{sf.name}</span>
                                        </label>
                                        <div className="text-accent text-sm">{sf.price ? `₹${sf.price}` : ''}</div>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                        <div className="mt-3 flex items-center justify-between">
                          <div className="text-sm text-gray-400">Selected features total</div>
                          <div className="text-white font-semibold">₹{featuresTotal}</div>
                        </div>
                      </div>
                    )}

                    <CineField label="Mission Particulars" icon={MessageSquare}>
                      <textarea name="message" required value={formData.message} onChange={handleChange} placeholder="Tell us about your cinematic vision..." rows={4} className={`${inputCls} h-auto pt-3 pb-3 resize-none`} />
                    </CineField>

                    <button type="submit" disabled={loading} className="w-full h-14 rounded-xl bg-white text-black font-bold text-sm tracking-[0.2em] uppercase flex items-center justify-center gap-3 hover:bg-accent hover:text-black active:scale-[0.98] transition-all duration-300 shadow-[0_0_0_0_rgba(255,136,0,0)] hover:shadow-[0_0_30px_rgba(255,136,0,0.4)] disabled:opacity-50 disabled:cursor-not-allowed">
                      {loading ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <>Deploy Inquiry <Send size={16} /></>}
                    </button>

                    <p className="text-center text-[11px] text-gray-600"><FaWhatsapp className="inline mr-1 text-[#25D366]" size={11} />This will open WhatsApp with your inquiry pre-filled</p>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ContactSection;
