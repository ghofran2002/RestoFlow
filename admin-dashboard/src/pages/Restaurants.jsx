import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus, Search, Store, MapPin, Phone, Mail,
  Wallet, Edit, Trash2, CheckCircle2,
  PauseCircle, XCircle, AlertCircle, BarChart3, LockKeyhole,
} from 'lucide-react';
import { restaurantsApi } from '../api/restaurants';
import { statsApi } from '../api/stats';
import ResetPasswordModal from '../components/ResetPasswordModal';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import EmptyState from '../components/ui/EmptyState';

const statusConfig = {
  pending: { label: 'En attente', color: 'amber', icon: AlertCircle },
  active: { label: 'Actif', color: 'emerald', icon: CheckCircle2 },
  paused: { label: 'En pause', color: 'amber', icon: PauseCircle },
  rejected: { label: 'Rejeté', color: 'red', icon: XCircle },
  blocked: { label: 'Bloqué', color: 'red', icon: XCircle },
};

const Restaurants = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [statsRestaurant, setStatsRestaurant] = useState(null);

  const loadRestaurants = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await restaurantsApi.list({ search: search || undefined });
      setRestaurants(data.items);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRestaurants();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadRestaurants();
  };

  // 🔥 SUPPRESSION
  const handleDelete = async (restaurant) => {
    const confirmed = window.confirm(
      `⚠️ Supprimer "${restaurant.name}" ?\n\n` +
        `Cette action est IRRÉVERSIBLE. Elle supprimera également :\n` +
        `• Le portefeuille et les points\n` +
        `• Toutes les catégories et produits\n` +
        `• L'historique des commandes\n\n` +
        `Les comptes owners seront déliés mais conservés.`
    );
    if (!confirmed) return;

    try {
      const { data } = await restaurantsApi.delete(restaurant._id);
      alert(
        `✅ Restaurant "${restaurant.name}" supprimé avec succès.\n\n` +
          `Éléments supprimés :\n` +
          `• Catégories : ${data.stats?.categories || 0}\n` +
          `• Produits : ${data.stats?.products || 0}\n` +
          `• Commandes : ${data.stats?.orders || 0}`
      );
      loadRestaurants();
    } catch (err) {
      alert(
        `❌ Erreur : ${err.response?.data?.message || 'Impossible de supprimer'}`
      );
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-16 h-16 border-4 border-brand-100 border-t-brand-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-8 h-1 bg-gradient-brand rounded-full" />
            <span className="text-xs font-bold uppercase tracking-wider text-brand-500">
              Gestion
            </span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-display font-bold text-ink-900">
            Restaurants
          </h1>
          <p className="text-ink-500 mt-1">
            {restaurants.length} restaurant{restaurants.length !== 1 ? 's' : ''} sur la plateforme
          </p>
        </div>
        <Button icon={Plus} onClick={() => setShowCreateModal(true)} size="lg">
          Nouveau restaurant
        </Button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Search */}
      <form onSubmit={handleSearch} className="relative">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher par nom, email ou ville..."
          className="w-full pl-12 pr-4 py-3 rounded-xl border border-ink-200 bg-white
                     text-ink-900 placeholder:text-ink-400
                     focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
        />
      </form>

      {/* Grid */}
      {restaurants.length === 0 ? (
        <EmptyState
          icon={Store}
          title="Aucun restaurant"
          description="Créez votre premier restaurant pour commencer."
          action={
            <Button icon={Plus} onClick={() => setShowCreateModal(true)}>
              Créer un restaurant
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {restaurants.map((r, i) => {
            const cfg = statusConfig[r.status] || statusConfig.pending;
            const StatusIcon = cfg.icon;
            return (
              <motion.div
                key={r._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ y: -4 }}
                className="group bg-white rounded-2xl border border-ink-100 shadow-card hover:shadow-hover transition-all duration-300 overflow-hidden"
              >
                {/* Cover */}
                <div className="relative h-32 bg-gradient-brand overflow-hidden">
                  {r.coverImage ? (
                    <img
                      src={r.coverImage}
                      alt={r.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <>
                      <div className="absolute inset-0 bg-gradient-to-br from-brand-500 via-violet-500 to-coral-500 opacity-90" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Store size={40} className="text-white/50" />
                      </div>
                    </>
                  )}
                  <div className="absolute top-3 right-3">
                    <div className="px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm shadow-md flex items-center gap-1.5">
                      <StatusIcon size={12} className={`text-${cfg.color}-600`} />
                      <span className={`text-xs font-bold text-${cfg.color}-600`}>
                        {cfg.label}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5">
                  <h3 className="font-display font-bold text-lg text-ink-900 mb-1 line-clamp-1">
                    {r.name}
                  </h3>
                  <p className="text-sm text-ink-500 mb-3 flex items-center gap-1">
                    <MapPin size={12} />
                    {r.address?.city || 'Adresse inconnue'}
                  </p>

                  <div className="space-y-1.5 mb-4">
                    <div className="flex items-center gap-2 text-xs text-ink-500">
                      <Mail size={12} />
                      <span className="truncate">{r.email}</span>
                    </div>
                    {r.phone && (
                      <div className="flex items-center gap-2 text-xs text-ink-500">
                        <Phone size={12} />
                        <span>{r.phone}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between py-3 border-t border-ink-100 mb-3">
                    <div className="flex items-center gap-1.5">
                      <Wallet size={14} className="text-brand-500" />
                      <span className="font-display font-bold text-brand-500">
                        {r.walletId?.balance || 0}
                      </span>
                      <span className="text-xs text-ink-400">pts</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelectedRestaurant(r)}
                      className="flex-1 py-2 rounded-lg bg-brand-50 text-brand-600 hover:bg-brand-100 text-xs font-semibold transition-colors flex items-center justify-center gap-1"
                    >
                      <Edit size={12} /> Gérer
                    </button>
                    <button
                      onClick={async () => {
                        try {
                          const { data } = await statsApi.restaurantStats(r._id);
                          setStatsRestaurant({ restaurant: r, stats: data.data });
                        } catch (err) {
                          alert('Erreur chargement stats');
                        }
                      }}
                      className="flex-1 py-2 rounded-lg bg-violet-50 text-violet-600 hover:bg-violet-100 text-xs font-semibold transition-colors flex items-center justify-center gap-1"
                    >
                      <BarChart3 size={12} /> Stats
                    </button>
                    <button
                      onClick={() => handleDelete(r)}
                      className="py-2 px-3 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                      title="Supprimer"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Modals */}
      {showCreateModal && (
        <CreateRestaurantModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            loadRestaurants();
          }}
        />
      )}
      {selectedRestaurant && (
        <ManageRestaurantModal
          restaurant={selectedRestaurant}
          onClose={() => setSelectedRestaurant(null)}
          onUpdate={() => {
            setSelectedRestaurant(null);
            loadRestaurants();
          }}
        />
      )}
      {statsRestaurant && (
        <RestaurantStatsModal
          data={statsRestaurant}
          onClose={() => setStatsRestaurant(null)}
        />
      )}
    </div>
  );
};

// ─── Create Modal ─────────────────────────────────
const CreateRestaurantModal = ({ onClose, onSuccess }) => {
  const [form, setForm] = useState({
    name: '', email: '', phone: '', description: '',
    street: '', city: '', zip: '',
    ownerEmail: '', ownerName: '', ownerPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await restaurantsApi.create({
        ...form,
        address: { street: form.street, city: form.city, zip: form.zip },
      });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title="Nouveau restaurant" maxWidth="max-w-2xl">
      <form onSubmit={handleSubmit} className="p-6 space-y-5">
        {error && (
          <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <Input label="Nom" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="col-span-2" />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <Input label="Téléphone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="col-span-2" />
        </div>

        <div>
          <h3 className="font-display font-bold text-ink-900 mb-3">Adresse</h3>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Rue" value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} className="col-span-2" />
            <Input label="Ville" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <Input label="Code postal" value={form.zip} onChange={(e) => setForm({ ...form, zip: e.target.value })} />
          </div>
        </div>

        <div>
          <h3 className="font-display font-bold text-ink-900 mb-3">Compte propriétaire</h3>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Nom" value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} />
            <Input label="Email" type="email" value={form.ownerEmail} onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })} />
            <Input label="Mot de passe" type="password" value={form.ownerPassword} onChange={(e) => setForm({ ...form, ownerPassword: e.target.value })} className="col-span-2" />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose} className="flex-1">Annuler</Button>
          <Button type="submit" loading={loading} className="flex-1">Créer</Button>
        </div>
      </form>
    </Modal>
  );
};

// ─── Manage Modal ─────────────────────────────────
const ManageRestaurantModal = ({ restaurant, onClose, onUpdate }) => {
  const [wallet, setWallet] = useState(null);
  const [creditAmount, setCreditAmount] = useState('');
  const [creditNote, setCreditNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resetUser, setResetUser] = useState(null);

  const loadWallet = async () => {
    try {
      const { data } = await restaurantsApi.getWallet(restaurant._id);
      setWallet(data);
    } catch {
      setError('Erreur wallet');
    }
  };

  useEffect(() => {
    loadWallet();
  }, []);

  const handleStatusChange = async (newStatus) => {
    setLoading(true);
    try {
      await restaurantsApi.changeStatus(restaurant._id, newStatus);
      onUpdate();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  const handleCredit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await restaurantsApi.creditWallet(restaurant._id, Number(creditAmount), creditNote);
      setCreditAmount('');
      setCreditNote('');
      loadWallet();
      onUpdate();
    } catch (err) {
      setError('Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title={restaurant.name}>
      <div className="p-6 space-y-6">
        {error && (
          <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>
        )}

        {restaurant.ownerId?.email && (
          <div className="p-4 bg-ink-50 rounded-xl">
            <p className="text-sm font-semibold text-ink-700">Compte propriétaire</p>
            <p className="text-sm text-ink-500 mt-1">{restaurant.ownerId.email}</p>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              icon={LockKeyhole}
              className="mt-3"
              onClick={() => setResetUser(restaurant.ownerId)}
            >
              Réinitialiser le mot de passe
            </Button>
          </div>
        )}

        <div>
          <p className="text-sm font-semibold text-ink-700 mb-3">Changer le statut</p>
          <div className="flex flex-wrap gap-2">
            {['active', 'paused', 'blocked', 'pending'].map((s) => (
              <button
                key={s}
                onClick={() => handleStatusChange(s)}
                disabled={loading || restaurant.status === s}
                className={`px-4 py-2 rounded-lg text-sm font-medium capitalize ${
                  restaurant.status === s
                    ? 'bg-gradient-brand text-white shadow-md'
                    : 'bg-ink-100 text-ink-600 hover:bg-ink-200'
                } disabled:opacity-50`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-ink-700 mb-3">Portefeuille</p>
          <div className="bg-gradient-brand rounded-2xl p-5 text-white mb-4">
            <p className="text-xs text-white/70 mb-1">Solde</p>
            <p className="text-4xl font-display font-bold">
              {wallet?.wallet?.balance ?? '...'}
            </p>
            <p className="text-sm text-white/70">points</p>
          </div>

          <form onSubmit={handleCredit} className="space-y-3">
            <Input
              label="Points à créditer"
              type="number"
              value={creditAmount}
              onChange={(e) => setCreditAmount(e.target.value)}
              required
            />
            <Input
              label="Note (optionnel)"
              value={creditNote}
              onChange={(e) => setCreditNote(e.target.value)}
            />
            <Button type="submit" loading={loading} icon={Plus} className="w-full">
              Créditer
            </Button>
          </form>
        </div>

        {wallet?.movements?.length > 0 && (
          <div>
            <p className="text-sm font-semibold text-ink-700 mb-3">Historique</p>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {wallet.movements.slice(0, 10).map((m) => (
                <div key={m._id} className="flex justify-between p-2 bg-ink-50 rounded-lg text-sm">
                  <span className="capitalize text-ink-600">
                    {m.reason.replace('_', ' ')}
                  </span>
                  <span
                    className={
                      m.type === 'credit'
                        ? 'text-emerald-600 font-bold'
                        : 'text-red-600 font-bold'
                    }
                  >
                    {m.type === 'credit' ? '+' : '-'}
                    {m.amount}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      {resetUser && (
        <ResetPasswordModal
          user={resetUser}
          onClose={() => setResetUser(null)}
          onSuccess={() => {
            setResetUser(null);
            alert('Mot de passe réinitialisé.');
          }}
        />
      )}
    </Modal>
  );
};

// ─── Stats Modal ─────────────────────────────────
const RestaurantStatsModal = ({ data, onClose }) => {
  const { restaurant, stats } = data;
  return (
    <Modal isOpen onClose={onClose} title={`Stats - ${restaurant.name}`}>
      <div className="p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-brand-50 rounded-xl p-4">
            <p className="text-xs text-brand-600">Commandes</p>
            <p className="text-3xl font-display font-bold text-brand-600">{stats.totalOrders}</p>
          </div>
          <div className="bg-emerald-50 rounded-xl p-4">
            <p className="text-xs text-emerald-600">Livrées</p>
            <p className="text-3xl font-display font-bold text-emerald-600">{stats.deliveredOrders}</p>
          </div>
          <div className="bg-red-50 rounded-xl p-4">
            <p className="text-xs text-red-600">Annulées</p>
            <p className="text-3xl font-display font-bold text-red-600">{stats.cancelledOrders}</p>
          </div>
          <div className="bg-violet-50 rounded-xl p-4">
            <p className="text-xs text-violet-600">CA</p>
            <p className="text-3xl font-display font-bold text-violet-600">
              {stats.revenue.toFixed(0)} DT
            </p>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-ink-700 mb-3">Top 5 produits</p>
          {stats.topProducts?.length === 0 ? (
            <p className="text-sm text-ink-400 italic">Aucune donnée</p>
          ) : (
            <div className="space-y-2">
              {stats.topProducts.map((p) => (
                <div key={p.productId} className="flex justify-between p-3 bg-ink-50 rounded-lg">
                  <span className="font-medium">{p.name}</span>
                  <span className="font-bold text-brand-500">{p.totalQuantity}×</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default Restaurants;