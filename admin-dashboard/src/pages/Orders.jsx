import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search, ShoppingBag, Filter, Eye, Receipt,
  User, Store, Clock, MapPin, AlertCircle, Truck,
} from 'lucide-react';
import { ordersApi } from '../api/orders';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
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
    try {
      const { data } = await ordersApi.list({
        status: statusFilter || undefined,
        search: search || undefined,
      });
      setOrders(data.items);
    } catch (err) {
      setError('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadOrders(); }, [statusFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadOrders();
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <span className="w-8 h-1 bg-gradient-brand rounded-full" />
          <span className="text-xs font-bold uppercase tracking-wider text-brand-500">Gestion</span>
        </div>
        <h1 className="text-3xl lg:text-4xl font-display font-bold text-ink-900">Commandes</h1>
        <p className="text-ink-500 mt-1">{orders.length} commande(s)</p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle size={18} /> {error}
        </div>
      )}

      <form onSubmit={handleSearch} className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par numéro de commande..."
            className="w-full pl-12 pr-4 py-3 rounded-xl border border-ink-200 bg-white text-ink-900 placeholder:text-ink-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-3 rounded-xl border border-ink-200 bg-white font-medium focus:border-brand-500"
        >
          <option value="">Tous statuts</option>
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

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-16 h-16 border-4 border-brand-100 border-t-brand-500 rounded-full animate-spin" />
        </div>
      ) : orders.length === 0 ? (
        <EmptyState icon={Receipt} title="Aucune commande" description="Les commandes apparaîtront ici." />
      ) : (
        <div className="space-y-3">
          {orders.map((o, i) => (
            <motion.div
              key={o._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              whileHover={{ x: 4 }}
              onClick={() => setSelectedOrder(o)}
              className="bg-white rounded-2xl p-5 border border-ink-100 shadow-card hover:shadow-hover transition-all cursor-pointer"
            >
              <div className="flex flex-wrap items-center gap-4">
                {/* Order number */}
                <div className="flex items-center gap-3 flex-1 min-w-[180px]">
                  <div className="w-12 h-12 rounded-xl bg-brand-50 flex items-center justify-center">
                    <Receipt size={20} className="text-brand-500" />
                  </div>
                  <div>
                    <p className="font-mono font-bold text-ink-900 text-sm">{o.orderNumber}</p>
                    <p className="text-xs text-ink-500">{o.items?.length} article(s)</p>
                  </div>
                </div>

                {/* Client */}
                <div className="flex items-center gap-2 min-w-[140px]">
                  <User size={14} className="text-ink-400" />
                  <div>
                    <p className="text-sm font-medium">{o.clientId?.name}</p>
                    <p className="text-xs text-ink-500">Client</p>
                  </div>
                </div>

                {/* Restaurant */}
                <div className="flex items-center gap-2 min-w-[140px]">
                  <Store size={14} className="text-ink-400" />
                  <div>
                    <p className="text-sm font-medium">{o.restaurantId?.name}</p>
                    <p className="text-xs text-ink-500">Restaurant</p>
                  </div>
                </div>

                {/* 🔥 Livreur */}
                <div className="flex items-center gap-2 min-w-[140px]">
                  <Truck size={14} className="text-ink-400" />
                  <div>
                    <p className={`text-sm font-medium ${!o.deliveryId?.livreurId?.name ? 'text-ink-400 italic' : ''}`}>
                      {o.deliveryId?.livreurId?.name || 'Non assigné'}
                    </p>
                    <p className="text-xs text-ink-500">Livreur</p>
                  </div>
                </div>

                <Badge status={o.status} dot />

                <div className="text-right ml-auto">
                  <p className="font-display font-bold text-lg text-brand-500">{o.totalAmount} DT</p>
                  <p className="text-xs text-ink-500">{new Date(o.createdAt).toLocaleDateString()}</p>
                </div>

                <button className="p-2 rounded-lg bg-brand-50 text-brand-600 hover:bg-brand-100">
                  <Eye size={16} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {selectedOrder && (
        <OrderDetailModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
      )}
    </div>
  );
};

const OrderDetailModal = ({ order, onClose }) => {
  return (
    <Modal isOpen onClose={onClose} title={`Commande ${order.orderNumber}`} maxWidth="max-w-2xl">
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between p-4 bg-ink-50 rounded-xl">
          <Badge status={order.status} dot />
          <div className="text-right">
            <p className="text-xs text-ink-500">Total</p>
            <p className="font-display font-bold text-2xl text-brand-500">{order.totalAmount} DT</p>
          </div>
        </div>

        {/* Client, Restaurant, Livreur */}
        <div>
          <h3 className="font-display font-bold mb-3">Client, Restaurant & Livreur</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-3 bg-ink-50 rounded-xl">
              <div className="flex items-center gap-1.5 mb-1">
                <User size={12} className="text-ink-400" />
                <p className="text-xs text-ink-500">Client</p>
              </div>
              <p className="font-medium">{order.clientId?.name}</p>
              <p className="text-xs text-ink-500 truncate">{order.clientId?.email}</p>
              {order.clientId?.phone && (
                <p className="text-xs text-ink-500">{order.clientId.phone}</p>
              )}
            </div>
            <div className="p-3 bg-ink-50 rounded-xl">
              <div className="flex items-center gap-1.5 mb-1">
                <Store size={12} className="text-ink-400" />
                <p className="text-xs text-ink-500">Restaurant</p>
              </div>
              <p className="font-medium">{order.restaurantId?.name}</p>
              <p className="text-xs text-ink-500">{order.restaurantId?.address?.city}</p>
            </div>
            <div className="p-3 bg-ink-50 rounded-xl">
              <div className="flex items-center gap-1.5 mb-1">
                <Truck size={12} className="text-ink-400" />
                <p className="text-xs text-ink-500">Livreur</p>
              </div>
              <p className={`font-medium ${!order.deliveryId?.livreurId?.name ? 'text-ink-400 italic' : ''}`}>
                {order.deliveryId?.livreurId?.name || 'Non assigné'}
              </p>
              {order.deliveryId?.livreurId?.phone && (
                <p className="text-xs text-ink-500">{order.deliveryId.livreurId.phone}</p>
              )}
            </div>
          </div>
        </div>

        {/* Articles */}
        <div>
          <h3 className="font-display font-bold mb-3">Articles</h3>
          <div className="space-y-2">
            {order.items?.map((item, i) => (
              <div key={i} className="flex justify-between p-3 bg-ink-50 rounded-lg">
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-xs text-ink-500">Quantité: {item.quantity}</p>
                </div>
                <p className="font-display font-bold text-brand-500">{(item.price * item.quantity).toFixed(2)} DT</p>
              </div>
            ))}
          </div>
        </div>

        {/* Adresse */}
        <div>
          <h3 className="font-display font-bold mb-3">Adresse de livraison</h3>
          <div className="p-3 bg-ink-50 rounded-xl flex items-start gap-2">
            <MapPin size={16} className="text-ink-400 mt-0.5" />
            <div className="text-sm">
              <p>{order.deliveryAddress?.street}</p>
              <p className="text-ink-500">{order.deliveryAddress?.city} {order.deliveryAddress?.zip}</p>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div>
          <h3 className="font-display font-bold mb-3">Timeline</h3>
          <div className="space-y-2">
            {order.statusHistory?.map((h, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                <div className="w-2 h-2 rounded-full bg-brand-500" />
                <span className="font-medium capitalize">{h.status}</span>
                <span className="text-xs text-ink-400 ml-auto">{new Date(h.at).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default Orders;