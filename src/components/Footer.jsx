import React from 'react';
import { Link } from 'react-router-dom';
import { Share2, MapPin, Phone, Mail } from 'lucide-react';
import { useSettings } from '../hooks/useFirebase';

export const Footer = () => {
  const { settings } = useSettings();

  return (
    <footer className="bg-[#0a0a0a] border-t border-white/10 pt-16 pb-8 text-gray-400">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="inline-block">
              <span className="text-2xl font-bold tracking-tighter text-white">
                {settings?.studioName ? settings.studioName.toUpperCase() : 'SAHASRA'}<span className="text-accent">.</span>
              </span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed max-w-sm">
              {settings?.aboutText || "Capturing life's most precious moments with a cinematic touch. Premium photography & videography studio."}
            </p>
            <div className="flex space-x-4 pt-2">
              {settings?.instagram && <a href={settings.instagram} className="hover:text-accent transition-colors"><Share2 size={20} /></a>}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/about" className="hover:text-accent transition-colors">About Studio</Link></li>
              <li><Link to="/services" className="hover:text-accent transition-colors">Our Services</Link></li>
              <li><Link to="/gallery" className="hover:text-accent transition-colors">Portfolio</Link></li>
              <li><Link to="/contact" className="hover:text-accent transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-white font-semibold mb-4">Services</h4>
            <ul className="space-y-2 text-sm">
              <li>Wedding Cinematic</li>
              <li>Pre-Wedding Shoots</li>
              <li>Baby Photography</li>
              <li>Events & Parties</li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h4 className="text-white font-bold text-lg">Contact Studio</h4>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex items-start space-x-3">
                <MapPin size={18} className="text-accent shrink-0 mt-0.5" />
                <span>{settings?.address || '123 Photography Lane, Cinematic City'}</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone size={18} className="text-accent shrink-0" />
                <span>{settings?.phone || '+1 (234) 567-8900'}</span>
              </li>
              <li className="flex items-center space-x-3">
                <Mail size={18} className="text-accent shrink-0" />
                <span>{settings?.email || 'hello@sahasraphotofactory.com'}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center text-gray-500 text-sm">
          <p>&copy; {new Date().getFullYear()} {settings?.studioName || 'Sahasra Photo Factory'}. All rights reserved.</p>
          <div className="flex space-x-4 mt-4 md:mt-0">
            <Link to="/privacy" className="hover:text-accent transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-accent transition-colors">Terms of Service</Link>
            <Link to="/admin" className="hover:text-accent transition-colors">Admin Login</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
