import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Building2, Mail, Phone, MapPin, ChefHat,
  Upload, X, AlertCircle, CheckCircle, Save,
  Truck, Clock, DollarSign, Image as ImageIcon,
} from 'lucide-react';
import { restaurantsApi } from '../api/restaurants';
import { uploadApi } from '../api/upload';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import SectionTitle from '../components/ui/SectionTitle';

const Profile = () => {
  const [restaurant, setRestaurant] = useState(null);
  const [form, setForm] = useState({
    name: '', email: '', phone: '', description: '',
    cuisineType: '', deliveryFee: 0,
    street: '', city: '', zip: '',
    coverImage: '', logo: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const r = await restaurantsApi.getMyRestaurant();
        if (!r) { setError('Aucun restaurant associé'); setLoading(false); return; }
        setRestaurant(r);
        setForm({
          name: r.name || '',
          email: r.email || '',
          phone: r.phone || '',
          description: r.description || '',
          cuisineType: r.cuisineType || '',
          deliveryFee: r.deliveryFee || 0,
          street: r.address?.street || '',
          city: r.address?.city || '',
          zip: r.address?.zip || '',
          coverImage: r.coverImage || '',
          logo: r.logo || '',
        });
      } catch (err) {
        setError(err.response?.data?.message || 'Erreur');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleFileUpload = async (e, field) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (field === 'logo') setUploadingLogo(true);
    else setUploadingCover(true);
    setError('');
    try {
      const url = await uploadApi.uploadImage(file);
      setForm((prev) => ({ ...prev, [field]: url }));
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur upload');
    } finally {
      if (field === 'logo') setUploadingLogo(false);
      else setUploadingCover(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await restaurantsApi.updateProfile(restaurant._id, {
        name: form.name,
        email: form.email,
        phone: form.phone,
        description: form.description,
        cuisineType: form.cuisineType,
        deliveryFee: Number(form.deliveryFee),
        coverImage: form.coverImage || null,
        logo: form.logo || null,
        address: { street: form.street, city: form.city, zip: form.zip },
      });
      setSuccess('Profil mis à jour avec succès !');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-700 rounded-full animate-spin" />
      </div>
    );
  }

  const resolveImage = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path.replace('localhost', window.location.hostname);
    return `http://localhost:5000${path}`;
  };

  return (
    <div className="space-y-8">
      {/* Header avec cover */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl"
      >
        {/* Cover */}
        <div className="h-48 bg-gradient-to-br from-primary-900 via-primary-800 to-dark relative">
          {form.coverImage && (
            <img
              src={resolveImage(form.coverImage)}
              alt="Cover"
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          {/* Upload cover button */}
          <label className="absolute top-4 right-4 cursor-pointer">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleFileUpload(e, 'coverImage')}
              className="hidden"
              disabled={uploadingCover}
            />
            <div className="bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-white/30 transition-colors flex items-center gap-2">
              <ImageIcon size={16} />
              {uploadingCover ? 'Upload...' : 'Changer la couverture'}
            </div>
          </label>
        </div>

        {/* Profile info overlay */}
        <div className="relative -mt-16 ml-8 flex items-end gap-4">
          <div className="relative">
            <div className="w-32 h-32 rounded-2xl bg-white border-4 border-white shadow-xl overflow-hidden">
              {form.logo ? (
                <img
                  src={resolveImage(form.logo)}
                  alt="Logo"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-primary-100 to-cream-100 flex items-center justify-center">
                  <ChefHat size={48} className="text-primary-700" />
                </div>
              )}
            </div>
            <label className="absolute -bottom-2 -right-2 cursor-pointer">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload(e, 'logo')}
                className="hidden"
                disabled={uploadingLogo}
              />
              <div className="w-10 h-10 rounded-xl bg-primary-700 text-white flex items-center justify-center shadow-lg hover:bg-primary-800 transition-colors">
                <Upload size={16} />
              </div>
            </label>
          </div>
          <div className="pb-4 flex-1">
            <h1 className="text-3xl font-serif font-bold text-dark">
              {form.name || 'Mon Restaurant'}
            </h1>
            <p className="text-gray-500">{form.cuisineType || 'Cuisine'}</p>
          </div>
        </div>
      </motion.div>

      {success && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm flex items-center gap-2"
        >
          <CheckCircle size={18} />
          {success}
        </motion.div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Informations générales */}
        <Card padding="p-8">
          <SectionTitle label="Informations" title="Votre restaurant" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Input
              label="Nom du restaurant"
              icon={Building2}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <Input
              label="Email"
              icon={Mail}
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
            <Input
              label="Téléphone"
              icon={Phone}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <Input
              label="Type de cuisine"
              icon={ChefHat}
              value={form.cuisineType}
              onChange={(e) => setForm({ ...form, cuisineType: e.target.value })}
              placeholder="Tunisienne, Italienne..."
            />
          </div>
          <div className="mt-5">
            <label className="block text-sm font-semibold text-dark mb-2">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={4}
              className="input-premium resize-none"
              placeholder="Décrivez votre restaurant..."
            />
          </div>
        </Card>

        {/* Adresse */}
        <Card padding="p-8">
          <SectionTitle label="Localisation" title="Adresse" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Input
              label="Rue"
              icon={MapPin}
              value={form.street}
              onChange={(e) => setForm({ ...form, street: e.target.value })}
              className="md:col-span-3"
            />
            <Input
              label="Ville"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
            <Input
              label="Code postal"
              value={form.zip}
              onChange={(e) => setForm({ ...form, zip: e.target.value })}
            />
            <Input
              label="Frais de livraison (DT)"
              icon={DollarSign}
              type="number"
              step="0.5"
              value={form.deliveryFee}
              onChange={(e) => setForm({ ...form, deliveryFee: e.target.value })}
            />
          </div>
        </Card>

        {/* Submit */}
        <div className="flex justify-end">
          <Button
            type="submit"
            icon={Save}
            loading={saving}
            disabled={uploadingLogo || uploadingCover}
            size="lg"
          >
            Enregistrer les modifications
          </Button>
        </div>
      </form>
    </div>
  );
};

export default Profile;