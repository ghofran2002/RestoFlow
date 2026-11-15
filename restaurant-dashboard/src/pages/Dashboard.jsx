import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ShoppingBag, TrendingUp, Users, Wallet,
  ChefHat, Clock, CheckCircle2, ArrowUpRight, ArrowDownRight,
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { restaurantsApi } from '../api/restaurants';
import { statsApi } from '../api/stats';

const Dashboard = () => {
  const { user } = useAuth();
  const [restaurant, setRestaurant] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [stats, setStats] = useState(null);
  const [breakdown, setBreakdown] = useState({});
  const [clientsCount, setClientsCount] = useState(0);
  const [dailySales, setDailySales] = useState([]);
  const [monthlySales, setMonthlySales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const r = await restaurantsApi.getMyRestaurant();
        if (!r) {
          setError('Aucun restaurant associé à ce compte');
          setLoading(false);
          return;
        }
        setRestaurant(r);

        const [walletRes, statsRes, breakdownRes, clientsRes, dailyRes, monthlyRes] =
          await Promise.all([
            restaurantsApi.getWallet(r._id),
            statsApi.restaurantStats(r._id),
            statsApi.statusBreakdown(r._id),
            statsApi.clientsCount(r._id),
            statsApi.dailySales(r._id, 30),
            statsApi.monthlySales(r._id, 12),
          ]);

        setWallet(walletRes.data);
        setStats(statsRes.data.data);
        setBreakdown(breakdownRes.data.data || {});
        setClientsCount(clientsRes.data.data || 0);
        setDailySales(dailyRes.data.data || []);
        setMonthlySales(monthlyRes.data.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Erreur de chargement');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-700 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 font-medium">Chargement des statistiques...</p>
        </div>
      </div>
    );
  }

  const statsCards = [
    {
      icon: ShoppingBag,
      label: 'Commandes totales',
      value: stats?.totalOrders || 0,
      color: 'primary',
    },
    {
      icon: Clock,
      label: 'En attente',
      value: breakdown.pending || 0,
      color: 'warning',
    },
    {
      icon: CheckCircle2,
      label: 'Livrées',
      value: breakdown.delivered || 0,
      color: 'success',
    },
    {
      icon: TrendingUp,
      label: "Chiffre d'affaires",
      value: `${(stats?.revenue || 0).toFixed(0)} DT`,
      color: 'accent',
    },
    {
      icon: Users,
      label: 'Clients uniques',
      value: clientsCount,
      color: 'primary',
    },
    {
      icon: Wallet,
      label: 'Points',
      value: wallet?.wallet?.balance || 0,
      color: 'success',
    },
  ];

  const colorMap = {
    primary: { icon: 'text-primary-700', bg: 'bg-primary-50', gradient: 'from-primary-500 to-primary-700' },
    accent: { icon: 'text-accent-600', bg: 'bg-accent-50', gradient: 'from-accent-400 to-accent-600' },
    success: { icon: 'text-emerald-700', bg: 'bg-emerald-50', gradient: 'from-emerald-400 to-emerald-600' },
    warning: { icon: 'text-amber-700', bg: 'bg-amber-50', gradient: 'from-amber-400 to-amber-600' },
  };

  return (
    <div className="space-y-8">
      {/* ─── Hero Banner ──────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-900 via-primary-800 to-dark p-8 lg:p-12"
      >
        {/* Decorative elements */}
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-accent-500/20 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-primary-500/30 blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-10 h-1 bg-gradient-to-r from-accent-400 to-accent-600 rounded-full" />
              <span className="text-xs font-bold uppercase tracking-wider text-accent-400">
                Tableau de bord
              </span>
            </div>
            <h1 className="text-3xl lg:text-5xl font-serif font-bold text-white mb-3">
              {restaurant?.name || 'Votre restaurant'}
            </h1>
            <p className="text-white/60 text-lg max-w-xl">
              Voici un aperçu de votre activité aujourd'hui. Prêt à cuisiner quelque chose d'exceptionnel ?
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
              <p className="text-xs text-white/50 mb-1">Statut</p>
              <p className="font-semibold text-white capitalize">
                {restaurant?.status === 'active' ? '✓ Actif' : restaurant?.status}
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
              <p className="text-xs text-white/50 mb-1">Ville</p>
              <p className="font-semibold text-white">{restaurant?.address?.city || '—'}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ─── Stat Cards ───────────────────────────────── */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <span className="decorative-line" />
          <span className="text-xs font-bold uppercase tracking-wider text-primary-700">
            Vue d'ensemble
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {statsCards.map((card, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.4 }}
              whileHover={{ y: -4 }}
              className="bg-white rounded-2xl p-5 border border-cream-200 shadow-card hover:shadow-hover transition-all duration-300 relative overflow-hidden group"
            >
              <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${colorMap[card.color].gradient} opacity-5 rounded-full -mr-12 -mt-12 group-hover:opacity-10 transition-opacity`} />
              <div className="relative">
                <div className={`w-11 h-11 rounded-xl ${colorMap[card.color].bg} flex items-center justify-center mb-3`}>
                  <card.icon size={20} className={colorMap[card.color].icon} />
                </div>
                <p className="text-2xl lg:text-3xl font-serif font-bold text-dark">
                  {card.value}
                </p>
                <p className="text-xs text-gray-500 mt-1 font-medium">{card.label}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ─── Charts ───────────────────────────────────── */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <span className="decorative-line" />
          <span className="text-xs font-bold uppercase tracking-wider text-primary-700">
            Évolution
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: Ventes quotidiennes */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="bg-white rounded-2xl p-6 border border-cream-200 shadow-card"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-serif text-xl font-bold text-dark">Ventes quotidiennes</h3>
                <p className="text-sm text-gray-500">30 derniers jours</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center">
                <TrendingUp size={20} className="text-primary-700" />
              </div>
            </div>

            {dailySales.length === 0 ? (
              <div className="h-[250px] flex items-center justify-center text-gray-400 text-sm">
                Aucune donnée disponible
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={dailySales}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F5EFE6" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #F5EFE6',
                      borderRadius: '12px',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="orders"
                    stroke="#8B1E3F"
                    strokeWidth={3}
                    name="Commandes"
                    dot={{ fill: '#8B1E3F', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="revenue"
                    stroke="#D4AF37"
                    strokeWidth={3}
                    name="Revenus (DT)"
                    dot={{ fill: '#D4AF37', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </motion.div>

          {/* Chart 2: Ventes mensuelles */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="bg-white rounded-2xl p-6 border border-cream-200 shadow-card"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-serif text-xl font-bold text-dark">Ventes mensuelles</h3>
                <p className="text-sm text-gray-500">12 derniers mois</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-accent-50 flex items-center justify-center">
                <ShoppingBag size={20} className="text-accent-600" />
              </div>
            </div>

            {monthlySales.length === 0 ? (
              <div className="h-[250px] flex items-center justify-center text-gray-400 text-sm">
                Aucune donnée disponible
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={monthlySales}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F5EFE6" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #F5EFE6',
                      borderRadius: '12px',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar yAxisId="left" dataKey="orders" fill="#8B1E3F" name="Commandes" radius={[8, 8, 0, 0]} />
                  <Bar yAxisId="right" dataKey="revenue" fill="#D4AF37" name="Revenus (DT)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </motion.div>
        </div>
      </div>

      {/* ─── Top 5 Produits ───────────────────────────── */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <span className="decorative-line" />
          <span className="text-xs font-bold uppercase tracking-wider text-primary-700">
            Meilleures ventes
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="bg-white rounded-2xl p-6 border border-cream-200 shadow-card"
        >
          {!stats?.topProducts || stats.topProducts.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <ChefHat size={40} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">Aucune vente enregistrée pour le moment</p>
            </div>
          ) : (
            <div className="space-y-3">
              {stats.topProducts.map((p, i) => (
                <div
                  key={p.productId || i}
                  className="flex items-center gap-4 p-4 rounded-xl bg-cream-50 hover:bg-cream-100 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-700 to-primary-900 flex items-center justify-center text-white font-serif font-bold shadow-md">
                    #{i + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-dark">{p.name}</p>
                    <p className="text-sm text-gray-500">{p.totalQuantity} vendus</p>
                  </div>
                  <div className="text-right">
                    <p className="font-serif font-bold text-primary-700">
                      {(p.totalQuantity * (p.price || 0)).toFixed(0)} DT
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}
    </div>
  );
};

export default Dashboard;