import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Edit2, Trash2, Gift, Calendar, Percent,
  Tag, AlertCircle, Power,
} from 'lucide-react';
import { restaurantsApi } from '../api/restaurants';
import { promotionsApi } from '../api/promotions';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import EmptyState from '../components/ui/EmptyState';

const Promotions = () => {
  const [restaurant, setRestaurant] = useState(null);
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const r = await restaurantsApi.getMyRestaurant();
      if (!r) { setError('Aucun restaurant'); setLoading(false); return; }
      setRestaurant(r);
      const { data } = await promotionsApi.list(r._id);
      setPromotions(data.promotions || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cette promotion ?')) return;
    try {
      await promotionsApi.remove(id);
      loadData();
    } catch (err) {
      setError('Erreur de suppression');
    }
  };

  const handleToggle = async (p) => {
    try {
      await promotionsApi.update(p._id, { isActive: !p.isActive });
      loadData();
    } catch (err) {
      setError('Erreur');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-700 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 font-medium">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="decorative-line" />
            <span className="text-xs font-bold uppercase tracking-wider text-primary-700">
              Marketing
            </span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-serif font-bold text-dark">
            Promotions
          </h1>
          <p className="text-gray-500 mt-1">{promotions.length} promotion(s)</p>
        </div>
        <Button
          icon={Plus}
          onClick={() => { setEditing(null); setShowModal(true); }}
        >
          Nouvelle promotion
        </Button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Promotions grid */}
      {promotions.length === 0 ? (
        <EmptyState
          icon={Gift}
          title="Aucune promotion"
          description="Créez votre première offre pour attirer plus de clients."
          action={
            <Button icon={Plus} onClick={() => setShowModal(true)}>
              Créer une promotion
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <AnimatePresence>
            {promotions.map((p, i) => (
              <motion.div
                key={p._id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ y: -4 }}
                className={`relative overflow-hidden rounded-2xl border shadow-card hover:shadow-hover transition-all duration-300 ${
                  p.isActive
                    ? 'bg-gradient-to-br from-primary-50 to-cream-50 border-primary-200'
                    : 'bg-white border-cream-200 opacity-70'
                }`}
              >
                {/* Decorative */}
                <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-accent-500/10" />

                <div className="relative p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        p.isActive ? 'bg-accent-500' : 'bg-gray-200'
                      }`}>
                        <Gift size={20} className={p.isActive ? 'text-white' : 'text-gray-500'} />
                      </div>
                      <span className={`text-xs font-bold uppercase tracking-wider px-2 py-1 rounded-md ${
                        p.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                      }`}>
                        {p.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>

                  <h3 className="font-serif font-bold text-xl text-dark mb-2">
                    {p.name}
                  </h3>

                  <div className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white border border-primary-200 mb-4">
                    <Tag size={14} className="text-primary-700" />
                    <code className="font-mono text-sm font-bold text-primary-700">{p.code}</code>
                  </div>

                  <div className="text-center py-4 mb-4">
                    <p className="text-5xl font-serif font-bold text-primary-700">
                      -{p.discountPercent}
                      <span className="text-2xl">%</span>
                    </p>
                    <p className="text-xs text-gray-500 mt-1 uppercase tracking-wider font-bold">
                      de réduction
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
                    <Calendar size={14} />
                    <span>
                      Du {new Date(p.startDate).toLocaleDateString()} au {new Date(p.endDate).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex gap-2 pt-4 border-t border-cream-200">
                    <button
                      onClick={() => handleToggle(p)}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                        p.isActive
                          ? 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100'
                          : 'bg-green-50 text-green-700 hover:bg-green-100'
                      }`}
                    >
                      <Power size={14} />
                      {p.isActive ? 'Désactiver' : 'Activer'}
                    </button>
                    <button
                      onClick={() => { setEditing(p); setShowModal(true); }}
                      className="p-2 rounded-lg bg-primary-50 text-primary-700 hover:bg-primary-100"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(p._id)}
                      className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditing(null); }}
        title={editing ? 'Modifier la promotion' : 'Nouvelle promotion'}
      >
        <PromotionForm
          restaurantId={restaurant?._id}
          promotion={editing}
          onClose={() => { setShowModal(false); setEditing(null); }}
          onSuccess={() => { setShowModal(false); setEditing(null); loadData(); }}
        />
      </Modal>
    </div>
  );
};

const PromotionForm = ({ restaurantId, promotion, onClose, onSuccess }) => {
  const isEdit = !!promotion;
  const [form, setForm] = useState({
    name: promotion?.name || '',
    code: promotion?.code || '',
    discountPercent: promotion?.discountPercent || 10,
    startDate: promotion?.startDate?.slice(0, 10) || '',
    endDate: promotion?.endDate?.slice(0, 10) || '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isEdit) {
        await promotionsApi.update(promotion._id, form);
      } else {
        await promotionsApi.create(restaurantId, form);
      }
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-4">
      {error && <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}

      <Input
        label="Nom de la promotion"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
        placeholder="Ex: Promo Pizza"
        required
      />

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Code promo"
          value={form.code}
          onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
          placeholder="PIZZA10"
          required
        />
        <Input
          label="Réduction (%)"
          type="number"
          min="1"
          max="100"
          value={form.discountPercent}
          onChange={(e) => setForm({ ...form, discountPercent: Number(e.target.value) })}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Date de début"
          type="date"
          value={form.startDate}
          onChange={(e) => setForm({ ...form, startDate: e.target.value })}
          required
        />
        <Input
          label="Date de fin"
          type="date"
          value={form.endDate}
          onChange={(e) => setForm({ ...form, endDate: e.target.value })}
          required
        />
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onClose} className="flex-1">
          Annuler
        </Button>
        <Button type="submit" loading={loading} className="flex-1">
          {isEdit ? 'Enregistrer' : 'Créer'}
        </Button>
      </div>
    </form>
  );
};

export default Promotions;