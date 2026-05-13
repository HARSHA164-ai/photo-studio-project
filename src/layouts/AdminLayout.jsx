import React, { useEffect, useState } from 'react';
import { Outlet, Navigate, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Image as ImageIcon, 
  Layers, 
  Grid, 
  Briefcase, 
  MessageSquare, 
  CalendarCheck, 
  Settings, 
  LogOut,
  Camera,
  Menu,
  Home as HomeIcon
} from 'lucide-react';
import { auth } from '../firebase/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { motion } from 'framer-motion';

const sidebarLinks = [
  { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Hero Media', path: '/admin/hero', icon: ImageIcon },
  { name: 'Categories', path: '/admin/categories', icon: Layers },
  { name: 'Gallery', path: '/admin/gallery', icon: Grid },
  { name: 'Services', path: '/admin/services', icon: Briefcase },
  { name: 'Testimonials', path: '/admin/testimonials', icon: MessageSquare },
  { name: 'Bookings', path: '/admin/bookings', icon: CalendarCheck },
  { name: 'Settings', path: '/admin/settings', icon: Settings },
];

export const AdminLayout = () => {
  const [user, setUser] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/admin/login');
  };

  if (loading) {
    return <div className="min-h-screen bg-[#050505] flex items-center justify-center text-white">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  return (
    <div className="min-h-screen bg-[#050505] flex font-sans text-white">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-[#0a0a0a] border-r border-white/10 flex-col fixed h-full z-20">
        <div className="p-6 border-b border-white/10 flex items-center space-x-3">
          <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center text-black">
            <Camera size={24} />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight tracking-tight">SAHASRA</h1>
            <p className="text-[10px] uppercase tracking-widest text-accent font-semibold">Admin Console</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
          {sidebarLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path || location.pathname.startsWith(`${link.path}/`);
            return (
              <Link
                key={link.name}
                to={link.path}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                  isActive 
                    ? 'bg-accent/10 text-accent font-medium' 
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon size={20} className={isActive ? 'text-accent' : 'text-gray-500'} />
                <span>{link.name}</span>
                {isActive && (
                  <motion.div 
                    layoutId="active-indicator"
                    className="absolute left-0 w-1 h-8 bg-accent rounded-r-full"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button 
            onClick={handleLogout}
            className="flex items-center justify-center w-full space-x-2 px-4 py-3 rounded-xl text-gray-400 hover:bg-white/5 hover:text-white transition-colors"
          >
            <LogOut size={20} />
            <span>Secure Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-30 bg-transparent backdrop-blur-sm p-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-3">
          <button
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-md bg-white/5 hover:bg-white/10 transition-colors"
          >
            <Menu size={20} />
          </button>

          <Link to="/" className="ml-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center text-black">
                <Camera size={18} />
              </div>
              <div className="hidden">
                <span className="font-bold">SAHASRA</span>
              </div>
            </div>
          </Link>

          <Link to="/" className="ml-auto">
            <button className="px-4 py-2 bg-white/6 border border-white/10 rounded-lg backdrop-blur-sm hover:bg-white/8 transition-colors text-sm font-medium">
              <div className="flex items-center gap-2">
                <HomeIcon size={16} />
                <span>Home</span>
              </div>
            </button>
          </Link>
        </div>
      </header>

      {/* Mobile Drawer */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#0a0a0a] border-r border-white/10 transform transition-transform duration-300 md:hidden ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 border-b border-white/10 flex items-center space-x-3">
          <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center text-black">
            <Camera size={24} />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight tracking-tight">SAHASRA</h1>
            <p className="text-[10px] uppercase tracking-widest text-accent font-semibold">Admin Console</p>
          </div>
          <button onClick={() => setMobileOpen(false)} className="ml-auto p-1 text-gray-400 hover:text-white">
            ✕
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
          {sidebarLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path || location.pathname.startsWith(`${link.path}/`);
            return (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                  isActive 
                    ? 'bg-accent/10 text-accent font-medium' 
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon size={20} className={isActive ? 'text-accent' : 'text-gray-500'} />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button 
            onClick={() => { setMobileOpen(false); handleLogout(); }}
            className="flex items-center justify-center w-full space-x-2 px-4 py-3 rounded-xl text-gray-400 hover:bg-white/5 hover:text-white transition-colors"
          >
            <LogOut size={20} />
            <span>Secure Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 min-h-screen bg-background pt-16 md:pt-0">
        {/* Desktop Home glass button */}
        <div className="hidden md:flex fixed top-6 right-6 z-30">
          <Link to="/">
            <button className="px-4 py-2 bg-white/6 border border-white/10 rounded-lg backdrop-blur-sm hover:bg-white/8 transition-colors text-sm font-medium flex items-center gap-2">
              <HomeIcon size={16} />
              <span>Home</span>
            </button>
          </Link>
        </div>
        <div className="p-8 md:p-12 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
