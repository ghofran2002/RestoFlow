import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus, Search, Truck, Phone, Mail, Bike,
  Car, Footprints, Edit2, Trash2, CheckCircle, XCircle, MapPin,
  LockKeyhole,
} from 'lucide-react';
import { usersApi } from '../api/users';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import Input from '../components/ui/Input';
import EmptyState from '../components/ui/EmptyState';
import ResetPasswordModal from '../components/ResetPasswordModal';

const vehicleIcons = {
  moto: Bike,
  velo: Footprints,
  voiture: Car,
};

const vehicleLabels = {
  moto: 'Moto',
  velo: 'Vélo',
  voiture: 'Voiture',
};

const Livreurs = () => {
  const [livreurs, setLivreurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [resetUser, setResetUser] = useState(null);

  const loadLivreurs = async () => {
    setLoading(true);
    try {
      const { data } = await usersApi.listLivreurs();
      setLivreurs(data.livreurs);
    } catch (err) {
      setError('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadLivreurs(); }, []);

  const filtered = livreurs.filter((l) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      l.name?.toLowerCase().includes(s) ||
      l.email?.toLowerCase().includes(s) ||
      l.cin?.toLowerCase().includes(s)
    );
  });

  const handleDelete = async (livreur) => {
    if (!window.confirm(`Supprimer "${livreur.name}" ?`)) return;
    try {
      await usersApi.deleteLivreur(livreur._id);
      loadLivreurs();
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-8 h-1 bg-gradient-brand rounded-full" />
            <span className="text-xs font-bold uppercase tracking-wider text-brand-500">Gestion</span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-display font-bold text-ink-900">Livreurs</h1>
          <p className="text-ink-500 mt-1">{livreurs.length} livreur(s) inscrit(s)</p>
        </div>
        <Button icon={Plus} onClick={() => { setEditing(null); setShowModal(true); }} size="lg">
          Nouveau livreur
        </Button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
      )}

      <div className="relative">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher par nom, email ou CIN..."
          className="w-full pl-12 pr-4 py-3 rounded-xl border border-ink-200 bg-white text-ink-900 placeholder:text-ink-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-16 h-16 border-4 border-brand-100 border-t-brand-500 rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={Truck} title="Aucun livreur" description="Ajoutez votre premier livreur." action={<Button icon={Plus} onClick={() => setShowModal(true)}>Ajouter un livreur</Button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((l, i) => {
            const VehicleIcon = vehicleIcons[l.vehicleType] || Truck;
            return (
              <motion.div
                key={l._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                whileHover={{ y: -4 }}
                className="bg-white rounded-2xl p-5 border border-ink-100 shadow-card hover:shadow-hover transition-all"
              >
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-brand flex items-center justify-center text-white shadow-glow">
                    <VehicleIcon size={22} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-ink-900 truncate">{l.name}</p>
                    <p className="text-xs text-ink-500 truncate">{l.cin || 'Pas de CIN'}</p>
                  </div>
                  <Badge status={l.isActive ? 'active' : 'blocked'} dot />
                </div>

                <div className="space-y-1.5 mb-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail size={14} className="text-ink-400" />
                    <span className="text-ink-600 truncate">{l.email}</span>
                  </div>
                  {l.phone && (
                    <div className="flex items-center gap-2 text-sm">
                      <Phone size={14} className="text-ink-400" />
                      <span className="text-ink-600">{l.phone}</span>
                    </div>
                  )}
                  {l.vehicleType && (
                    <div className="flex items-center gap-2 text-sm">
                      <VehicleIcon size={14} className="text-ink-400" />
                      <span className="text-ink-600">{vehicleLabels[l.vehicleType]} {l.vehiclePlate && `(${l.vehiclePlate})`}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-ink-100 mb-3">
                  <span className="text-xs text-ink-500">Livraisons</span>
                  <span className="font-display font-bold text-brand-500">{l.deliveriesCount || 0}</span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => { setEditing(l); setShowModal(true); }}
                    className="flex-1 py-2 rounded-lg bg-brand-50 text-brand-600 hover:bg-brand-100 text-xs font-semibold transition-colors flex items-center justify-center gap-1"
                  >
                    <Edit2 size={12} /> Modifier
                  </button>
                  <button
                    onClick={() => handleDelete(l)}
                    className="py-2 px-3 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                  >
                    <Trash2 size={12} />
                  </button>
                  <button
                    onClick={() => setResetUser(l)}
                    className="py-2 px-3 rounded-lg bg-ink-50 text-ink-600 hover:bg-ink-100 transition-colors"
                    title="Réinitialiser le mot de passe"
                  >
                    <LockKeyhole size={12} />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {showModal && (
        <LivreurModal
          livreur={editing}
          onClose={() => { setShowModal(false); setEditing(null); }}
          onSuccess={() => { setShowModal(false); setEditing(null); loadLivreurs(); }}
        />
      )}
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
    </div>
  );
};

const LivreurModal = ({ livreur, onClose, onSuccess }) => {
  const isEdit = !!livreur;
  const [form, setForm] = useState({
    name: livreur?.name || '',
    email: livreur?.email || '',
    password: '',
    phone: livreur?.phone || '',
    cin: livreur?.cin || '',
    street: livreur?.address?.street || '',
    city: livreur?.address?.city || '',
    zip: livreur?.address?.zip || '',
    vehicleType: livreur?.vehicleType || '',
    vehiclePlate: livreur?.vehiclePlate || '',
    isActive: livreur?.isActive ?? true,
    isAvailable: livreur?.isAvailable ?? true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = {
        name: form.name,
        phone: form.phone,
        cin: form.cin,
        address: { street: form.street, city: form.city, zip: form.zip },
        vehicleType: form.vehicleType || null,
        vehiclePlate: form.vehiclePlate || null,
        isActive: form.isActive,
        isAvailable: form.isAvailable,
      };
      if (isEdit) {
        await usersApi.updateLivreur(livreur._id, payload);
      } else {
        await usersApi.createLivreur({ ...payload, email: form.email, password: form.password });
      }
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title={isEdit ? 'Modifier livreur' : 'Nouveau livreur'} maxWidth="max-w-2xl">
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        {error && <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}

        <div className="grid grid-cols-2 gap-4">
          <Input label="Nom complet" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="CIN" value={form.cin} onChange={(e) => setForm({ ...form, cin: e.target.value })} />
          {!isEdit && (
            <>
              <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              <Input label="Mot de passe" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
            </>
          )}
          <Input label="Téléphone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <div>
            <label className="block text-sm font-semibold text-ink-900 mb-2">Type de véhicule</label>
            <select value={form.vehicleType} onChange={(e) => setForm({ ...form, vehicleType: e.target.value })} className="input-premium">
              <option value="">—</option>
              <option value="moto">Moto</option>
              <option value="velo">Vélo</option>
              <option value="voiture">Voiture</option>
            </select>
          </div>
          <Input label="Matricule" value={form.vehiclePlate} onChange={(e) => setForm({ ...form, vehiclePlate: e.target.value })} />
        </div>

        <div>
          <h3 className="font-display font-bold mb-3">Adresse</h3>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Rue" value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} className="col-span-2" />
            <Input label="Ville" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <Input label="Code postal" value={form.zip} onChange={(e) => setForm({ ...form, zip: e.target.value })} />
          </div>
        </div>

        {isEdit && (
          <div className="flex gap-4">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="w-4 h-4 rounded border-ink-300 text-brand-500 focus:ring-brand-500" />
              <span className="text-sm">Compte actif</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.isAvailable} onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })} className="w-4 h-4 rounded border-ink-300 text-brand-500 focus:ring-brand-500" />
              <span className="text-sm">Disponible</span>
            </label>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose} className="flex-1">Annuler</Button>
          <Button type="submit" loading={loading} className="flex-1">{isEdit ? 'Enregistrer' : 'Créer'}</Button>
        </div>
      </form>
    </Modal>
  );
};

export default Livreurs;