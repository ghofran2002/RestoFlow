import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search, Users, Phone, Mail, ShoppingBag,
  MapPin, AlertCircle, User, Eye,
} from 'lucide-react';
import { restaurantsApi } from '../api/restaurants';
import { statsApi } from '../api/stats';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';

const Clients = () => {
  const [restaurant, setRestaurant] = useState(null);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedClient, setSelectedClient] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const r = await restaurantsApi.getMyRestaurant();
        if (!r) {
          setError('Aucun restaurant associé');
          setLoading(false);
          return;
        }
        setRestaurant(r);

        const { data } = await statsApi.restaurantClients(r._id);
        setClients(data.clients || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Erreur de chargement');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filteredClients = clients.filter((c) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      c.name?.toLowerCase().includes(s) ||
      c.email?.toLowerCase().includes(s) ||
      c.phone?.toLowerCase().includes(s)
    );
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-700 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 font-medium">Chargement des clients...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <span className="decorative-line" />
          <span className="text-xs font-bold uppercase tracking-wider text-primary-700">
            Gestion des clients
          </span>
        </div>
        <h1 className="text-3xl lg:text-4xl font-serif font-bold text-dark">Clients</h1>
        <p className="text-gray-500 mt-1">
          {clients.length} client{clients.length !== 1 ? 's' : ''} ayant commandé chez vous
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher par nom, email ou téléphone..."
          className="w-full pl-12 pr-4 py-3 rounded-xl border border-cream-300 bg-white
                     text-dark placeholder:text-gray-400
                     focus:border-primary-700 focus:ring-2 focus:ring-primary-200"
        />
      </div>

      {/* Clients grid */}
      {filteredClients.length === 0 ? (
        <EmptyState
          icon={Users}
          title={clients.length === 0 ? 'Aucun client' : 'Aucun résultat'}
          description={
            clients.length === 0
              ? 'Les clients qui commandent chez vous apparaîtront ici.'
              : 'Essayez une autre recherche.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredClients.map((c, i) => (
            <motion.div
              key={c.clientId}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              whileHover={{ y: -4 }}
              className="bg-white rounded-2xl p-5 border border-cream-200 shadow-card hover:shadow-hover transition-all"
            >
              <div className="flex items-start gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-700 to-primary-900 flex items-center justify-center text-white font-serif font-bold shadow-md">
                  {c.name?.charAt(0)?.toUpperCase() || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-dark truncate">{c.name}</p>
                  <p className="text-xs text-gray-500 truncate">{c.email}</p>
                </div>
                <Badge status={c.isActive ? 'active' : 'blocked'} dot />
              </div>

              <div className="space-y-1.5 mb-4">
                {c.phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone size={14} className="text-gray-400" />
                    <span className="text-gray-600">{c.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm">
                  <ShoppingBag size={14} className="text-gray-400" />
                  <span className="text-gray-600">{c.ordersCount} commande(s)</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-cream-200">
                <div>
                  <p className="text-xs text-gray-500">Dépensé</p>
                  <p className="font-serif font-bold text-primary-700">
                    {c.totalSpent.toFixed(2)} DT
                  </p>
                </div>
                <button
                  onClick={() => setSelectedClient(c)}
                  className="p-2 rounded-lg bg-primary-50 text-primary-700 hover:bg-primary-100 transition-colors"
                >
                  <Eye size={16} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Client detail modal */}
      <Modal
        isOpen={!!selectedClient}
        onClose={() => setSelectedClient(null)}
        title={selectedClient?.name || 'Client'}
      >
        {selectedClient && restaurant && (
          <ClientDetailsContent
            client={selectedClient}
            restaurantId={restaurant._id}
          />
        )}
      </Modal>
    </div>
  );
};

const ClientDetailsContent = ({ client, restaurantId }) => {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    statsApi.restaurantClientDetails(restaurantId, client.clientId)
      .then(({ data }) => setDetails(data))
      .finally(() => setLoading(false));
  }, [restaurantId, client.clientId]);

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Chargement...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4 p-4 rounded-xl bg-cream-50">
        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary-700 to-primary-900 flex items-center justify-center text-white font-serif font-bold text-2xl shadow-md">
          {client.name?.charAt(0)?.toUpperCase()}
        </div>
        <div>
          <p className="font-serif font-bold text-xl text-dark">{client.name}</p>
          <p className="text-sm text-gray-500">{client.email}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 rounded-xl bg-cream-50">
          <p className="text-xs text-gray-500 mb-1">Téléphone</p>
          <p className="font-medium text-dark">{client.phone || '—'}</p>
        </div>
        <div className="p-3 rounded-xl bg-cream-50">
          <p className="text-xs text-gray-500 mb-1">Inscrit le</p>
          <p className="font-medium text-dark">
            {new Date(client.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>

      <div>
        <h3 className="font-serif font-bold text-lg text-dark mb-3">
          Historique ({details?.totalOrders || 0})
        </h3>
        {!details?.orders || details.orders.length === 0 ? (
          <p className="text-sm text-gray-500 italic">Aucune commande</p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {details.orders.map((o) => (
              <div key={o._id} className="p-3 rounded-xl bg-cream-50 flex justify-between items-center">
                <div>
                  <p className="font-mono text-sm font-semibold text-dark">{o.orderNumber}</p>
                  <p className="text-xs text-gray-500">{new Date(o.createdAt).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="font-serif font-bold text-primary-700">{o.totalAmount} DT</p>
                  <p className="text-xs text-gray-500 capitalize">{o.status}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Clients;