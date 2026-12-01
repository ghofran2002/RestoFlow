import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search, Users, Mail, Phone, ShoppingBag,
  UserX, UserCheck, Eye, AlertCircle, Ban, LockKeyhole,
} from 'lucide-react';
import { clientsApi } from '../api/clients';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import ResetPasswordModal from '../components/ResetPasswordModal';

const Clients = () => {
  const [clients, setClients] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedClient, setSelectedClient] = useState(null);
  const [resetUser, setResetUser] = useState(null);

  const loadClients = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await clientsApi.list({
        search: search || undefined,
        isActive: statusFilter === 'active' ? true : statusFilter === 'blocked' ? false : undefined,
      });
      setClients(data.clients);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadClients(); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadClients();
  };

  const handleBlock = async (client) => {
    if (!window.confirm(`Bloquer "${client.name}" ?`)) return;
    try {
      await clientsApi.block(client._id);
      loadClients();
      if (selectedClient?._id === client._id) setSelectedClient(null);
    } catch (err) {
      alert('Erreur');
    }
  };

  const handleUnblock = async (client) => {
    try {
      await clientsApi.unblock(client._id);
      loadClients();
      if (selectedClient?._id === client._id) setSelectedClient(null);
    } catch (err) {
      alert('Erreur');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <span className="w-8 h-1 bg-gradient-brand rounded-full" />
          <span className="text-xs font-bold uppercase tracking-wider text-brand-500">
            Gestion
          </span>
        </div>
        <h1 className="text-3xl lg:text-4xl font-display font-bold text-ink-900">Clients</h1>
        <p className="text-ink-500 mt-1">
          {pagination?.total || 0} client(s) inscrit(s)
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle size={18} /> {error}
        </div>
      )}

      {/* Filters */}
      <form onSubmit={handleSearch} className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom, email ou téléphone..."
            className="w-full pl-12 pr-4 py-3 rounded-xl border border-ink-200 bg-white text-ink-900 placeholder:text-ink-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setTimeout(loadClients, 100); }}
          className="px-4 py-3 rounded-xl border border-ink-200 bg-white font-medium focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
        >
          <option value="">Tous statuts</option>
          <option value="active">Actifs</option>
          <option value="blocked">Bloqués</option>
        </select>
        <Button type="submit" icon={Search}>Rechercher</Button>
      </form>

      {/* Clients grid */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-16 h-16 border-4 border-brand-100 border-t-brand-500 rounded-full animate-spin" />
        </div>
      ) : clients.length === 0 ? (
        <EmptyState icon={Users} title="Aucun client" description="Les clients apparaîtront ici." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {clients.map((c, i) => (
            <motion.div
              key={c._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              whileHover={{ y: -4 }}
              className="bg-white rounded-2xl p-5 border border-ink-100 shadow-card hover:shadow-hover transition-all"
            >
              <div className="flex items-start gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-brand flex items-center justify-center text-white font-display font-bold shadow-glow">
                  {c.name?.charAt(0)?.toUpperCase() || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-ink-900 truncate">{c.name}</p>
                  <p className="text-xs text-ink-500 truncate">{c.email}</p>
                </div>
                <Badge status={c.isActive ? 'active' : 'blocked'} dot />
              </div>

              <div className="space-y-1.5 mb-4">
                {c.phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone size={14} className="text-ink-400" />
                    <span className="text-ink-600">{c.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm">
                  <ShoppingBag size={14} className="text-ink-400" />
                  <span className="text-ink-600">{c.ordersCount} commande(s)</span>
                </div>
              </div>

              <div className="flex gap-2 pt-3 border-t border-ink-100">
                <button
                  onClick={() => setSelectedClient(c)}
                  className="flex-1 py-2 rounded-lg bg-brand-50 text-brand-600 hover:bg-brand-100 text-xs font-semibold transition-colors flex items-center justify-center gap-1"
                >
                  <Eye size={12} /> Détails
                </button>
                {c.isActive ? (
                  <button
                    onClick={() => handleBlock(c)}
                    className="flex-1 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-xs font-semibold transition-colors flex items-center justify-center gap-1"
                  >
                    <Ban size={12} /> Bloquer
                  </button>
                ) : (
                  <button
                    onClick={() => handleUnblock(c)}
                    className="flex-1 py-2 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 text-xs font-semibold transition-colors flex items-center justify-center gap-1"
                  >
                    <UserCheck size={12} /> Débloquer
                  </button>
                )}
                <button
                  onClick={() => setResetUser(c)}
                  className="p-2 rounded-lg bg-ink-50 text-ink-600 hover:bg-ink-100 text-xs font-semibold transition-colors"
                  title="Réinitialiser le mot de passe"
                >
                  <LockKeyhole size={14} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {selectedClient && (
        <ClientDetailsModal client={selectedClient} onClose={() => setSelectedClient(null)} />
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

const ClientDetailsModal = ({ client, onClose }) => {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    clientsApi.getDetails(client._id)
      .then(({ data }) => setDetails(data))
      .finally(() => setLoading(false));
  }, [client._id]);

  return (
    <Modal isOpen onClose={onClose} title={client.name}>
      <div className="p-6 space-y-6">
        {loading ? (
          <div className="text-center py-6 text-ink-500">Chargement...</div>
        ) : (
          <>
            <div className="flex items-center gap-4 p-4 bg-ink-50 rounded-xl">
              <div className="w-16 h-16 rounded-xl bg-gradient-brand flex items-center justify-center text-white font-display font-bold text-2xl">
                {client.name?.charAt(0)}
              </div>
              <div>
                <p className="font-display font-bold text-xl">{client.name}</p>
                <p className="text-sm text-ink-500">{client.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-ink-50 rounded-xl">
                <p className="text-xs text-ink-500 mb-1">Téléphone</p>
                <p className="font-medium">{client.phone || '—'}</p>
              </div>
              <div className="p-3 bg-ink-50 rounded-xl">
                <p className="text-xs text-ink-500 mb-1">Inscrit le</p>
                <p className="font-medium">{new Date(client.createdAt).toLocaleDateString()}</p>
              </div>
            </div>

            <div>
              <p className="font-display font-bold mb-3">Historique ({details?.totalOrders || 0})</p>
              {!details?.orders || details.orders.length === 0 ? (
                <p className="text-sm text-ink-400 italic">Aucune commande</p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {details.orders.map((o) => (
                    <div key={o._id} className="flex justify-between p-3 bg-ink-50 rounded-lg">
                      <div>
                        <p className="font-mono text-sm font-semibold">{o.orderNumber}</p>
                        <p className="text-xs text-ink-500">{o.restaurantId?.name}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-display font-bold text-brand-500">{o.totalAmount} DT</p>
                        <p className="text-xs text-ink-500 capitalize">{o.status}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </Modal>
  );
};

export default Clients;