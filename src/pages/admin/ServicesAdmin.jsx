import React, { useEffect, useState } from 'react';
import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase/firebase';
// hello plz work

export default function ServicesAdmin() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    price: '',
    desc: '',
    featuresText: '', // legacy textarea input
    featuresArray: [], // structured features with optional subfeatures
    isFeatured: false,
  });

  useEffect(() => {
    fetchServices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, 'services'));
      const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setServices(items);
    } catch (err) {
      console.error('Failed to fetch services', err);
    } finally {
      setLoading(false);
    }
  };

  // Structured features helpers (operate on formData.featuresArray)
  const addFeatureRow = () => {
    setFormData(fd => ({ ...fd, featuresArray: [...(fd.featuresArray || []), { name: '', subfeatures: [] }] }));
  };
  const updateFeatureRow = (i, patch) => {
    setFormData(fd => ({ ...fd, featuresArray: (fd.featuresArray || []).map((f, idx) => idx === i ? { ...f, ...patch } : f) }));
  };
  const removeFeatureRow = (i) => {
    setFormData(fd => ({ ...fd, featuresArray: (fd.featuresArray || []).filter((_, idx) => idx !== i) }));
  };
  const addSubfeature = (i) => {
    setFormData(fd => ({
      ...fd,
      featuresArray: (fd.featuresArray || []).map((f, idx) => idx === i ? { ...f, subfeatures: [...(f.subfeatures || []), { name: '', price: '' }] } : f)
    }));
  };
  const updateSubfeature = (i, j, patch) => {
    setFormData(fd => ({
      ...fd,
      featuresArray: (fd.featuresArray || []).map((f, idx) => {
        if (idx !== i) return f;
        return { ...f, subfeatures: (f.subfeatures || []).map((sf, sidx) => sidx === j ? { ...sf, ...patch } : sf) };
      })
    }));
  };
  const removeSubfeature = (i, j) => {
    setFormData(fd => ({
      ...fd,
      featuresArray: (fd.featuresArray || []).map((f, idx) => idx === i ? { ...f, subfeatures: (f.subfeatures || []).filter((_, sidx) => sidx !== j) } : f)
    }));
  };

  // Support lines like:
  // FeatureName|100
  // FeatureName|100 > Sub1|50, Sub2|30
  const parseFeaturesText = (text) => {
    return text
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean)
      .map(line => {
        // split parent feature and optional subfeatures using '>'
        const [parentPart, subsPart] = line.split('>').map(s => s && s.trim());
        const [name, priceRaw] = (parentPart || '').split('|').map(s => s && s.trim());
        const price = Number(String(priceRaw || '').replace(/[^0-9.]/g, '')) || '';
        const feature = price === '' ? { name } : { name, price };

        if (subsPart) {
          const subs = subsPart.split(',').map(s => s.trim()).filter(Boolean).map(subLine => {
            const [sname, spriceRaw] = subLine.split('|').map(s => s && s.trim());
            const sprice = Number(String(spriceRaw || '').replace(/[^0-9.]/g, '')) || '';
            return sprice === '' ? { name: sname } : { name: sname, price: sprice };
          });
          feature.subfeatures = subs;
        }

        return feature;
      });
  };

  const handleSaveService = async (e) => {
    e && e.preventDefault && e.preventDefault();
    setSaving(true);
    try {
      const features = (Array.isArray(formData.featuresArray) && formData.featuresArray.length > 0)
        ? formData.featuresArray
        : parseFeaturesText(formData.featuresText);
      const payload = {
        title: formData.title || '',
        price: formData.price || '',
        desc: formData.desc || '',
        features,
        isFeatured: !!formData.isFeatured,
      };

      if (editingId) {
        await updateDoc(doc(db, 'services', editingId), { ...payload, updatedAt: serverTimestamp() });
      } else {
        await addDoc(collection(db, 'services'), { ...payload, createdAt: serverTimestamp() });
      }

      setIsModalOpen(false);
      setEditingId(null);
      setFormData({ title: '', price: '', desc: '', featuresText: '', featuresArray: [], isFeatured: false });
      fetchServices();
    } catch (err) {
      console.error('Save failed', err);
      alert('Failed to save service (see console).');
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (service) => {
    const featuresText = (service.features || [])
      .map(f => {
        if (typeof f === 'string') return f;
        const parent = f.price ? `${f.name}|${f.price}` : f.name;
        if (f.subfeatures && Array.isArray(f.subfeatures) && f.subfeatures.length > 0) {
          const subs = f.subfeatures.map(sf => (sf.price ? `${sf.name}|${sf.price}` : sf.name)).join(', ');
          return `${parent} > ${subs}`;
        }
        return parent;
      })
      .join('\n');
    setEditingId(service.id);
    setFormData({
      title: service.title || '',
      price: service.price || '',
      desc: service.desc || '',
      featuresText,
      featuresArray: Array.isArray(service.features) ? service.features : [],
      isFeatured: !!service.isFeatured,
    });
    setIsModalOpen(true);
  };

  const handleToggleFeatured = async (id, current) => {
    try {
      await updateDoc(doc(db, 'services', id), { isFeatured: !current, updatedAt: serverTimestamp() });
      fetchServices();
    } catch (err) {
      console.error(err);
      alert('Failed to update featured status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this service?')) return;
    try {
      await deleteDoc(doc(db, 'services', id));
      fetchServices();
    } catch (err) {
      console.error(err);
      alert('Failed to delete service');
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Services & Packages</h1>
          <p className="text-gray-400">Manage the services offered</p>
        </div>
        <div>
          <button
            onClick={() => { setIsModalOpen(true); setEditingId(null); setFormData({ title: '', price: '', desc: '', featuresText: '', featuresArray: [], isFeatured: false }); }}
            className="px-4 py-2 bg-accent text-black rounded-md"
          >
            Add Service
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-white">Loading services...</div>
      ) : services.length === 0 ? (
        <div className="text-gray-400">No services found. Add one above.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map(s => (
            <div key={s.id} className={`p-4 rounded-lg bg-[#0b0b0b] border ${s.isFeatured ? 'border-accent' : 'border-white/5'}`}>
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-semibold text-white">{s.title}</h3>
                  <div className="text-accent font-medium">{s.price}</div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(s)} className="text-sm text-gray-300 px-2 py-1 rounded hover:bg-white/5">Edit</button>
                  <button onClick={() => handleDelete(s.id)} className="text-sm text-red-400 px-2 py-1 rounded hover:bg-white/5">Delete</button>
                </div>
              </div>
              <p className="text-sm text-gray-400 mt-3">{s.desc}</p>

              {s.features && s.features.length > 0 && (
                <ul className="mt-3 text-sm text-gray-300 space-y-1">
                  {s.features.map((f, i) => {
                    const name = (typeof f === 'string') ? f : (f.name || '');
                    const price = (typeof f === 'object' && f.price) ? f.price : '';
                    const subs = (f && typeof f === 'object' && Array.isArray(f.subfeatures)) ? f.subfeatures : [];
                    return (
                      <li key={i}>
                        <div className="flex justify-between">
                          <span>{name}</span>
                          <span className="text-accent">{price ? `₹${price}` : ''}</span>
                        </div>
                        {subs.length > 0 && (
                          <ul className="pl-4 mt-2 space-y-1">
                            {subs.map((sf, j) => (
                              <li key={j} className="flex justify-between text-gray-400">
                                <span className="text-sm">{sf.name}</span>
                                <span className="text-accent text-sm">{sf.price ? `₹${sf.price}` : ''}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}

              <div className="mt-4 flex items-center justify-between">
                <span className="text-sm text-gray-400">Featured</span>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={!!s.isFeatured} onChange={() => handleToggleFeatured(s.id, !!s.isFeatured)} />
                </label>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <style>{`.modal-scroll{max-height:70vh;overflow:auto;padding-right:12px;} .modal-scroll::-webkit-scrollbar{width:8px;} .modal-scroll::-webkit-scrollbar-thumb{background:rgba(255,136,0,0.35);border-radius:9999px;} .modal-scroll::-webkit-scrollbar-track{background:transparent;}`}</style>
          <div className="bg-[#0b0b0b] rounded-lg w-full max-w-2xl p-6 border border-white/10">
            <div className="modal-scroll">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-white">{editingId ? 'Edit Service' : 'Add Service'}</h2>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white">Close</button>
              </div>

              <form onSubmit={handleSaveService} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <input
                    required
                    placeholder="Package Title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="p-2 bg-black/50 border border-white/5 rounded"
                  />
                  <input
                    required
                    placeholder="Pricing text (e.g. From $2,500)"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="p-2 bg-black/50 border border-white/5 rounded"
                  />
                </div>

                <textarea
                  placeholder="Short description"
                  value={formData.desc}
                  onChange={(e) => setFormData({ ...formData, desc: e.target.value })}
                  className="w-full p-2 bg-black/50 border border-white/5 rounded min-h-[80px]"
                />

                <div>
                  <label className="text-sm text-gray-300">Features — use the editor below to add parent features and optional subfeatures. Parent price after <span className="italic">|</span>. Use the buttons to add/remove rows.</label>
                  <div className="w-full mt-2 space-y-3">
                    {(formData.featuresArray || []).map((f, i) => (
                      <div key={i} className="bg-black/20 p-3 rounded">
                        <div className="flex gap-2 items-center">
                          <input value={f.name || ''} onChange={(e) => updateFeatureRow(i, { name: e.target.value })} placeholder="Feature name" className="p-2 bg-black/50 border border-white/5 rounded w-full" />
                        </div>
                        <div className="mt-2">
                          <div className="flex items-center justify-between">
                            <div className="text-sm text-gray-300">Subfeatures</div>
                            <div className="flex gap-2">
                              <button type="button" onClick={() => addSubfeature(i)} className="px-2 py-1 bg-white/5 rounded text-sm">Add subfeature</button>
                              <button type="button" onClick={() => removeFeatureRow(i)} className="px-2 py-1 bg-red-600/30 rounded text-sm">Remove</button>
                            </div>
                          </div>
                          {(f.subfeatures || []).map((sf, j) => (
                            <div key={j} className="mt-2 flex gap-2 items-center">
                              <input value={sf.name || ''} onChange={(e) => updateSubfeature(i, j, { name: e.target.value })} placeholder="Subfeature name" className="p-2 bg-black/50 border border-white/5 rounded w-2/3" />
                              <input value={sf.price || ''} onChange={(e) => updateSubfeature(i, j, { price: e.target.value })} placeholder="Price (optional)" className="p-2 bg-black/50 border border-white/5 rounded w-1/3" />
                              <button type="button" onClick={() => removeSubfeature(i, j)} className="px-2 py-1 bg-red-600/30 rounded text-sm">X</button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                    <div>
                      <button type="button" onClick={addFeatureRow} className="px-3 py-2 bg-accent text-black rounded">Add Feature</button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 text-sm text-gray-300">
                    <input type="checkbox" checked={!!formData.isFeatured} onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })} />
                    Mark as featured
                  </label>
                </div>

                <div className="flex justify-end gap-3">
                  <button type="button" onClick={() => { setIsModalOpen(false); setEditingId(null); }} className="px-4 py-2 bg-white/5 rounded">Cancel</button>
                  <button type="submit" disabled={saving} className="px-4 py-2 bg-accent text-black rounded">
                    {saving ? 'Saving...' : (editingId ? 'Save Changes' : 'Add Package')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
