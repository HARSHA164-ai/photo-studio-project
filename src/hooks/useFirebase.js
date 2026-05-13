import { useState, useEffect } from 'react';
import { collection, doc, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase/firebase';

// Helper for global settings document
export const useSettings = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Assuming single document 'global' in 'settings' collection
    const unsub = onSnapshot(doc(db, "settings", "global"), (docSnapshot) => {
      if (docSnapshot.exists()) {
        setSettings({ id: docSnapshot.id, ...docSnapshot.data() });
      } else {
        setSettings({});
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  return { settings, loading };
};

// Generic hook for collections
export const useCollection = (collectionName, orderField = 'createdAt', orderDirection = 'desc') => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, collectionName), orderBy(orderField, orderDirection));
    const unsub = onSnapshot(q, (querySnapshot) => {
      const items = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setData(items);
      setLoading(false);
    }, (error) => {
      console.error(`Error fetching ${collectionName}:`, error);
      setLoading(false);
    });
    return () => unsub();
  }, [collectionName, orderField, orderDirection]);

  return { data, loading };
};

// Specific typed hooks
export const useHeroSlides = () => useCollection('heroSlides', 'order', 'asc');
export const useCategories = () => useCollection('categories', 'name', 'asc');
export const useGallery = () => useCollection('gallery');
export const useServices = () => useCollection('services', 'title', 'asc');
export const useTestimonials = () => useCollection('testimonials');
export const useInquiries = () => useCollection('inquiries');
