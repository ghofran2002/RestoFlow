import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bell, CheckCircle, AlertCircle, Clock, X,
  Mail, UserPlus, ShoppingBag, Gift, Wallet,
} from 'lucide-react';
import { notificationsApi } from '../api/notifications';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const { data } = await notificationsApi.mine();
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await notificationsApi.markAsRead(id);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsApi.markAllAsRead();
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const getIcon = (title) => {
    const t = title.toLowerCase();
    if (t.includes('commande')) return ShoppingBag;
    if (t.includes('bienvenue') || t.includes('inscription')) return UserPlus;
    if (t.includes('promo') || t.includes('offre')) return Gift;
    if (t.includes('wallet') || t.includes('point')) return Wallet;
    return Mail;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-700 rounded-full animate-spin" />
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
              Centre de notifications
            </span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-serif font-bold text-dark">
            Notifications
          </h1>
          <p className="text-gray-500 mt-1">
            {unreadCount > 0
              ? `${unreadCount} notification${unreadCount > 1 ? 's' : ''} non lue${unreadCount > 1 ? 's' : ''}`
              : 'Toutes les notifications sont lues'}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="secondary" icon={CheckCircle} onClick={handleMarkAllRead}>
            Tout marquer comme lu
          </Button>
        )}
      </div>

      {/* Notifications list */}
      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="Aucune notification"
          description="Vous recevrez ici les nouvelles de votre restaurant."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((n, i) => {
            const Icon = getIcon(n.title);
            return (
              <motion.div
                key={n._id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                onClick={() => !n.isRead && handleMarkRead(n._id)}
                className={`group relative rounded-2xl p-5 border cursor-pointer transition-all duration-300 ${
                  n.isRead
                    ? 'bg-white border-cream-200 hover:border-cream-300'
                    : 'bg-gradient-to-br from-primary-50 to-cream-50 border-primary-200 hover:shadow-hover'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    n.isRead ? 'bg-cream-100' : 'bg-primary-700'
                  }`}>
                    <Icon size={20} className={n.isRead ? 'text-gray-500' : 'text-white'} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 mb-1">
                      <div className="flex items-center gap-2">
                        {!n.isRead && (
                          <span className="w-2 h-2 rounded-full bg-primary-700" />
                        )}
                        <h3 className={`font-serif font-bold ${
                          n.isRead ? 'text-gray-600' : 'text-dark'
                        }`}>
                          {n.title}
                        </h3>
                      </div>
                      <span className="text-xs text-gray-400 flex-shrink-0">
                        {new Date(n.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className={`text-sm leading-relaxed ${
                      n.isRead ? 'text-gray-500' : 'text-gray-700'
                    }`}>
                      {n.message}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Notifications;