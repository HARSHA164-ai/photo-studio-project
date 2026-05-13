import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from 'react-hot-toast';
import { MainLayout } from './layouts/MainLayout';
import ScrollToTop from './components/ScrollToTop';
import ErrorBoundary from './components/ErrorBoundary';

// Public Pages
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import Gallery from './pages/Gallery';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';

// Admin Pages
import AdminLogin from './pages/AdminLogin';
import { AdminLayout } from './layouts/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import HeroMedia from './pages/admin/HeroMedia';
import Categories from './pages/admin/Categories';
import GalleryAdmin from './pages/admin/GalleryAdmin';
import ServicesAdmin from './pages/admin/ServicesAdmin';
import Testimonials from './pages/admin/Testimonials';
import Bookings from './pages/admin/Bookings';
import SettingsAdmin from './pages/admin/SettingsAdmin';

function App() {
  return (
    <HelmetProvider>
      <ErrorBoundary>
      <Toaster position="top-right" toastOptions={{
        style: { background: '#111', color: '#fff', border: '1px solid rgba(255,136,0,0.2)' }
      }} />
      <ScrollToTop />
      <Router>
        <Routes>
          {/* Public Routes with MainLayout */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/contact" element={<Contact />} />
          </Route>

          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route element={<AdminLayout />}>
            <Route path="/admin/dashboard" element={<Dashboard />} />
            <Route path="/admin" element={<Dashboard />} />
            <Route path="/admin/hero" element={<HeroMedia />} />
            <Route path="/admin/categories" element={<Categories />} />
            <Route path="/admin/gallery" element={<GalleryAdmin />} />
            <Route path="/admin/services" element={<ServicesAdmin />} />
            <Route path="/admin/testimonials" element={<Testimonials />} />
            <Route path="/admin/bookings" element={<Bookings />} />
            <Route path="/admin/settings" element={<SettingsAdmin />} />
          </Route>

          {/* 404 Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
      </ErrorBoundary>
    </HelmetProvider>
  );
}

export default App;
