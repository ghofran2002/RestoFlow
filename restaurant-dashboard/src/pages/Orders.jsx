import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search, Filter, Eye, Clock, Package,
  Truck, AlertCircle, Receipt, User,
  MapPin, Phone, Calendar,
} from 'lucide-react';
import { ordersApi } from '../api/orders';
import { usersApi } from '../api/users';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await ordersApi.list({
        status: statusFilter || undefined,
        search: search || undefined,
      });
      setOrders(data.items);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadOrders();
  };

  const handleStatusChange = async (orderId, newStatus) => {
    const note = window.prompt(`Note pour "${newStatus}" ? (optionnel)`) || '';
    try {
      await ordersApi.updateStatus(orderId, newStatus, note);
      setSelectedOrder(null);
      loadOrders();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur');
    }
  };

  const availableTransitions = (currentStatus) => {
    const map = {
      pending: ['accepted', 'refused'],
      accepted: ['preparing', 'cancelled'],
      preparing: ['ready', 'cancelled'],
      ready: ['in_delivery'],
      in_delivery: ['delivered'],
    };
    return map[currentStatus] || [];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-700 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 font-medium">Chargement des commandes...</p>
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
            Gestion des commandes
          </span>
        </div>
        <h1 className="text-3xl lg:text-4xl font-serif font-bold text-dark">
          Commandes
        </h1>
        <p className="text-gray-500 mt-1">{orders.length} commande(s)</p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Filters */}
      <form onSubmit={handleSearch} className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par numéro..."
            className="w-full pl-12 pr-4 py-3 rounded-xl border border-cream-300 bg-white
                       text-dark placeholder:text-gray-400
                       focus:border-primary-700 focus:ring-2 focus:ring-primary-200"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-3 rounded-xl border border-cream-300 bg-white font-medium
                     focus:border-primary-700 focus:ring-2 focus:ring-primary-200"
        >
          <option value="">Tous les statuts</option>
          <option value="pending">En attente</option>
          <option value="accepted">Acceptée</option>
          <option value="preparing">En préparation</option>
          <option value="ready">Prête</option>
          <option value="in_delivery">En livraison</option>
          <option value="delivered">Livrée</option>
          <option value="refused">Refusée</option>
          <option value="cancelled">Annulée</option>
        </select>
        <Button type="submit" icon={Filter}>Filtrer</Button>
      </form>

      {/* Orders list */}
      {orders.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="Aucune commande"
          description="Les commandes de vos clients apparaîtront ici."
        />
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {orders.map((o, i) => (
            <motion.div
              key={o._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              whileHover={{ x: 4 }}
              onClick={() => setSelectedOrder(o)}
              className="bg-white rounded-2xl p-5 border border-cream-200 shadow-card hover:shadow-hover transition-all duration-300 cursor-pointer"
            >
              <div className="flex flex-wrap items-center gap-4">
                {/* Order number */}
                <div className="flex items-center gap-3 flex-1 min-w-[200px]">
                  <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center">
                    <Receipt size={20} className="text-primary-700" />
                  </div>
                  <div>
                    <p className="font-mono font-bold text-dark text-sm">{o.orderNumber}</p>
                    <p className="text-xs text-gray-500">
                      {o.items?.length} article{o.items?.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                </div>

                {/* Client */}
                <div className="flex items-center gap-2 min-w-[150px]">
                  <User size={16} className="text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-dark">{o.clientId?.name}</p>
                    <p className="text-xs text-gray-500">{o.clientId?.phone || '—'}</p>
                  </div>
                </div>

                {/* Status */}
                <div className="flex items-center gap-2">
                  <Badge status={o.status} dot />
                </div>

                {/* Amount */}
                <div className="text-right">
                  <p className="font-serif font-bold text-lg text-primary-700">{o.totalAmount} DT</p>
                  <p className="text-xs text-gray-500">
                    {new Date(o.createdAt).toLocaleDateString()}
                  </p>
                </div>

                {/* Action */}
                <button className="p-2 rounded-lg bg-primary-50 text-primary-700 hover:bg-primary-100 transition-colors">
                  <Eye size={18} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Order detail modal */}
      <Modal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Commande ${selectedOrder.orderNumber}` : ''}
        maxWidth="max-w-2xl"
      >
        {selectedOrder && (
          <OrderDetailContent
            order={selectedOrder}
            onStatusChange={handleStatusChange}
            availableTransitions={availableTransitions}
          />
        )}
      </Modal>
    </div>
  );
};

const OrderDetailContent = ({ order, onStatusChange, availableTransitions }) => {
  const transitions = availableTransitions(order.status);

  return (
    <div className="p-6 space-y-6">
      {/* Status + Total */}
      <div className="flex justify-between items-center p-4 rounded-xl bg-cream-50">
        <div>
          <p className="text-xs text-gray-500 mb-1">Statut actuel</p>
          <Badge status={order.status} dot />
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500 mb-1">Total</p>
          <p className="font-serif font-bold text-2xl text-primary-700">{order.totalAmount} DT</p>
        </div>
      </div>

      {/* Client + Adresse */}
      <div>
        <h3 className="font-serif font-bold text-lg text-dark mb-3">Client & Livraison</h3>
        <div className="space-y-2 p-4 rounded-xl bg-cream-50">
          <div className="flex items-center gap-2">
            <User size={16} className="text-gray-400" />
            <span className="text-sm font-medium text-dark">{order.clientId?.name}</span>
          </div>
          {order.clientId?.phone && (
            <div className="flex items-center gap-2">
              <Phone size={16} className="text-gray-400" />
              <span className="text-sm text-gray-600">{order.clientId.phone}</span>
            </div>
          )}
          <div className="flex items-start gap-2">
            <MapPin size={16} className="text-gray-400 mt-0.5" />
            <span className="text-sm text-gray-600">
              {order.deliveryAddress?.street}<br />
              {order.deliveryAddress?.city} {order.deliveryAddress?.zip}
            </span>
          </div>
        </div>
      </div>

      {/* Items */}
      <div>
        <h3 className="font-serif font-bold text-lg text-dark mb-3">Articles</h3>
        <div className="space-y-2">
          {order.items.map((item, i) => (
            <div key={i} className="flex justify-between items-center p-3 rounded-xl bg-cream-50">
              <div>
                <p className="font-medium text-dark">{item.name}</p>
                <p className="text-xs text-gray-500">Quantité: {item.quantity}</p>
              </div>
              <p className="font-serif font-bold text-primary-700">
                {(item.price * item.quantity).toFixed(2)} DT
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Timeline */}
      <div>
        <h3 className="font-serif font-bold text-lg text-dark mb-3">Historique</h3>
        <div className="space-y-2">
          {order.statusHistory?.map((h, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-primary-700" />
              <span className="text-sm font-medium text-dark capitalize">{h.status}</span>
              <span className="text-xs text-gray-400 ml-auto">
                {new Date(h.at).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      {transitions.length > 0 && (
        <div>
          <h3 className="font-serif font-bold text-lg text-dark mb-3">Actions</h3>
          <div className="flex flex-wrap gap-2">
            {transitions.map((t) => (
              <Button
                key={t}
                size="sm"
                onClick={() => onStatusChange(order._id, t)}
              >
                → {t.replace('_', ' ')}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;