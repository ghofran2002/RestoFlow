import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bell, Plus, Send, CheckCircle, AlertCircle,
  User, Store, Truck, Users, X,
} from 'lucide-react';
import { notificationsApi } from '../api/notifications';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import EmptyState from '../components/ui/EmptyState';

const roleLabels = {
  all: { label: 'Tous les utilisateurs', icon: Users, color: 'brand' },
  client: { label: 'Tous les clients', icon: User, color: 'emerald' },
  restaurant_admin: { label: 'Tous les restaurants', icon: Store, color: 'violet' },
  livreur: { label: 'Tous les livreurs', icon: Truck, color: 'amber' },
};

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [recipients, setRecipients] = useState({ clients: [], restaurants: [], livreurs: [] });
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [notifsRes, recipientsRes] = await Promise.all([
        notificationsApi.list({ limit: 50 }),
        notificationsApi.getRecipients(),
      ]);
      setNotifications(notifsRes.data.items);
      setRecipients(recipientsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-8 h-1 bg-gradient-brand rounded-full" />
            <span className="text-xs font-bold uppercase tracking-wider text-brand-500">Communication</span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-display font-bold text-ink-900">Notifications</h1>
          <p className="text-ink-500 mt-1">Envoyez des messages aux utilisateurs</p>
        </div>
        <Button icon={Plus} onClick={() => setShowModal(true)} size="lg">
          Nouvelle notification
        </Button>
      </div>

      {success && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2"
        >
          <CheckCircle size={18} /> {success}
        </motion.div>
      )}

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-16 h-16 border-4 border-brand-100 border-t-brand-500 rounded-full animate-spin" />
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState icon={Bell} title="Aucune notification" description="Envoyez votre première notification." action={<Button icon={Plus} onClick={() => setShowModal(true)}>Envoyer</Button>} />
      ) : (
        <div className="space-y-3">
          {notifications.map((n, i) => {
            const role = roleLabels[n.recipientRole] || roleLabels.all;
            const RoleIcon = role.icon;
            return (
              <motion.div
                key={n._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="bg-white rounded-2xl p-5 border border-ink-100 shadow-card hover:shadow-hover transition-all"
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl bg-${role.color}-50 flex items-center justify-center flex-shrink-0`}>
                    <RoleIcon size={20} className={`text-${role.color}-500`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 mb-1">
                      <h3 className="font-display font-bold text-ink-900">{n.title}</h3>
                      <span className="text-xs text-ink-400 flex-shrink-0">
                        {new Date(n.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-ink-600 mb-2">{n.message}</p>
                    <div className="flex items-center gap-2 text-xs text-ink-500">
                      <RoleIcon size={12} />
                      <span>À : {role.label}</span>
                      {n.recipientId && <span>· {n.recipientId.name}</span>}
                      <span>· Par : {n.authorId?.name || 'Admin'}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {showModal && (
        <SendModal
          recipients={recipients}
          onClose={() => setShowModal(false)}
          onSuccess={(count) => {
            setShowModal(false);
            setSuccess(`Notification envoyée à ${count} destinataire(s) !`);
            loadData();
            setTimeout(() => setSuccess(''), 4000);
          }}
        />
      )}
    </div>
  );
};

const SendModal = ({ recipients, onClose, onSuccess }) => {
  const [form, setForm] = useState({
    recipientRole: 'all',
    recipientId: '',
    title: '',
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = {
        recipientRole: form.recipientRole,
        title: form.title,
        message: form.message,
      };
      if (form.recipientId) payload.recipientId = form.recipientId;
      const { data } = await notificationsApi.send(payload);
      onSuccess(data.count);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  const specificList =
    form.recipientRole === 'client' ? recipients.clients :
    form.recipientRole === 'restaurant_admin' ? recipients.restaurants :
    form.recipientRole === 'livreur' ? recipients.livreurs : [];

  return (
    <Modal isOpen onClose={onClose} title="Nouvelle notification">
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        {error && <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}

        <div>
          <label className="block text-sm font-semibold text-ink-900 mb-2">Destinataire</label>
          <select
            value={form.recipientRole}
            onChange={(e) => setForm({ ...form, recipientRole: e.target.value, recipientId: '' })}
            className="input-premium"
          >
            <option value="all">Tous les utilisateurs</option>
            <option value="client">Tous les clients</option>
            <option value="restaurant_admin">Tous les restaurants</option>
            <option value="livreur">Tous les livreurs</option>
          </select>
        </div>

        {form.recipientRole !== 'all' && specificList.length > 0 && (
          <div>
            <label className="block text-sm font-semibold text-ink-900 mb-2">
              Destinataire spécifique (optionnel)
            </label>
            <select
              value={form.recipientId}
              onChange={(e) => setForm({ ...form, recipientId: e.target.value })}
              className="input-premium"
            >
              <option value="">— Tous —</option>
              {specificList.map((u) => (
                <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
              ))}
            </select>
          </div>
        )}

        <Input
          label="Titre"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Ex: Bienvenue sur RestoFlow"
          required
        />

        <div>
          <label className="block text-sm font-semibold text-ink-900 mb-2">Message</label>
          <textarea
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            rows={4}
            className="input-premium resize-none"
            placeholder="Contenu du message..."
            required
          />
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose} className="flex-1">Annuler</Button>
          <Button type="submit" loading={loading} icon={Send} className="flex-1">Envoyer</Button>
        </div>
      </form>
    </Modal>
  );
};

export default Notifications;