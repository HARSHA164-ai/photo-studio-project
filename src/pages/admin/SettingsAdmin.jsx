import React, { useState, useEffect } from 'react';
import { SEO } from '../../components/SEO';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/Card';
import { Button } from '../../components/Button';
import { Input, Textarea } from '../../components/Input';
import { Save } from 'lucide-react';
import { useSettings } from '../../hooks/useFirebase';
import SmartImage from '../../components/SmartImage';
import { db } from '../../firebase/firebase';
import { doc, setDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';

const SettingsAdmin = () => {
  const { settings, loading } = useSettings();
  const [formData, setFormData] = useState({
    studioName: '',
    tagline: '',
    aboutText: '',
    phone: '',
    email: '',
    address: '',
    instagram: '',
    whatsapp: '',
    logoURL: '',
    defaultTitle: '',
    defaultKeywords: '',
    // Stats editable from admin
    statClients: '',
    statEvents: '',
    statAwards: '',
    statYears: ''
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings && Object.keys(settings).length > 0) {
      setFormData({
        studioName: settings.studioName || '',
        tagline: settings.tagline || '',
        aboutText: settings.aboutText || '',
        phone: settings.phone || '',
        email: settings.email || '',
        address: settings.address || '',
        instagram: settings.instagram || '',
        whatsapp: settings.whatsapp || '',
        logoURL: settings.logoURL || '',
          defaultTitle: settings.defaultTitle || '',
          defaultKeywords: settings.defaultKeywords || '',
          statClients: settings.statClients || '',
          statEvents: settings.statEvents || '',
          statAwards: settings.statAwards || '',
          statYears: settings.statYears || ''
      });
    }
  }, [settings]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await setDoc(doc(db, "settings", "global"), formData, { merge: true });
      toast.success("Settings saved successfully!");
    } catch (error) {
      console.error("Error saving settings:", error);
      toast.error("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-white p-8">Loading settings...</div>;

  return (
    <>
      <SEO title="Settings | Admin" />
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Studio Settings</h1>
          <p className="text-gray-400">Configure global website parameters and SEO</p>
        </div>
        <Button className="flex items-center gap-2 px-6" onClick={handleSave} disabled={saving}>
          <Save size={18} /> {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-[#111] border-white/5">
            <CardHeader>
              <CardTitle className="text-xl">General Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Studio Name</label>
                <Input name="studioName" value={formData.studioName} onChange={handleChange} placeholder="Sahasra Photo Factory" className="bg-black/40 border-white/5" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Tagline</label>
                <Input name="tagline" value={formData.tagline} onChange={handleChange} placeholder="Premium Cinematic Experience" className="bg-black/40 border-white/5" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">About Summary (Footer)</label>
                <Textarea name="aboutText" value={formData.aboutText} onChange={handleChange} placeholder="Capturing life's most precious moments..." className="bg-black/40 border-white/5 min-h-[80px]" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Site Stats (Clients / Events / Awards / Years)</label>
                <div className="grid grid-cols-2 gap-3">
                  <Input name="statClients" value={formData.statClients} onChange={handleChange} placeholder="500+" className="bg-black/40 border-white/5" />
                  <Input name="statEvents" value={formData.statEvents} onChange={handleChange} placeholder="300+" className="bg-black/40 border-white/5" />
                  <Input name="statAwards" value={formData.statAwards} onChange={handleChange} placeholder="15" className="bg-black/40 border-white/5" />
                  <Input name="statYears" value={formData.statYears} onChange={handleChange} placeholder="8" className="bg-black/40 border-white/5" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#111] border-white/5">
            <CardHeader>
              <CardTitle className="text-xl">Contact Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1.5">Phone Number</label>
                  <Input name="phone" value={formData.phone} onChange={handleChange} placeholder="+1 (234) 567-8900" className="bg-black/40 border-white/5" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1.5">Email Address</label>
                  <Input name="email" value={formData.email} onChange={handleChange} placeholder="hello@sahasraphotofactory.com" className="bg-black/40 border-white/5" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Physical Address</label>
                <Input name="address" value={formData.address} onChange={handleChange} placeholder="123 Photography Lane..." className="bg-black/40 border-white/5" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1.5">Instagram URL</label>
                  <Input name="instagram" value={formData.instagram} onChange={handleChange} placeholder="https://instagram.com/sahasra" className="bg-black/40 border-white/5" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1.5">WhatsApp Number (No +)</label>
                  <Input name="whatsapp" value={formData.whatsapp} onChange={handleChange} placeholder="1234567890" className="bg-black/40 border-white/5" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-[#111] border-white/5">
            <CardHeader>
              <CardTitle className="text-xl">Brand Assets</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-3">Studio Logo URL</label>
                <Input name="logoURL" value={formData.logoURL} onChange={handleChange} placeholder="https://..." className="bg-black/40 border-white/5 mb-4" />
                {formData.logoURL && (
                  <div className="w-full h-32 border-2 border-dashed border-white/10 rounded-xl flex items-center justify-center bg-black/40 overflow-hidden p-2">
                     <SmartImage src={formData.logoURL} alt="Logo preview" className="max-h-full max-w-full object-contain" />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#111] border-white/5">
            <CardHeader>
              <CardTitle className="text-xl">SEO Defaults</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Default Title Tag</label>
                <Input name="defaultTitle" value={formData.defaultTitle} onChange={handleChange} placeholder="Sahasra Photo Factory" className="bg-black/40 border-white/5" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Default Keywords</label>
                <Textarea name="defaultKeywords" value={formData.defaultKeywords} onChange={handleChange} placeholder="Wedding Photography, Cinematic..." className="bg-black/40 border-white/5 min-h-[80px]" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default SettingsAdmin;
