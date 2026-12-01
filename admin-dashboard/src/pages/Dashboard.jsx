import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Store, Users, Truck, ShoppingBag,
  TrendingUp, DollarSign, Clock,
  Sparkles, Activity,
  Percent,
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { statsApi } from '../api/stats';
import StatCard from '../components/StatCard';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [ordersData, setOrdersData] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [topRestaurants, setTopRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState('all');

  const periods = [
    { value: 'today', label: "Aujourd'hui" },
    { value: 'week', label: '7 jours' },
    { value: 'month', label: '30 jours' },
    { value: 'year', label: '1 an' },
    { value: 'all', label: 'Tout' },
  ];

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [statsRes, ordersRes, revenueRes, topRestosRes] = await Promise.all([
          statsApi.dashboard(period),
          statsApi.ordersPerDay(30),
          statsApi.revenuePerMonth(12),
          statsApi.topRestaurants(5),
        ]);

        setStats(statsRes.data.stats);
        setOrdersData(ordersRes.data.data || []);
        setRevenueData(revenueRes.data.data || []);
        setTopRestaurants(topRestosRes.data.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Erreur de chargement');
      } finally {
        setLoading(false);
      }
    })();
  }, [period]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-brand-100 border-t-brand-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-ink-500 font-medium">Chargement des statistiques...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-brand p-8 lg:p-12 text-white"
      >
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-500/30 rounded-full blur-3xl -mr-32 -mt-32" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-400/30 rounded-full blur-3xl -ml-32 -mb-32" />

        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-4">
            <div className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-xs font-bold uppercase tracking-wider flex items-center gap-1">
              <Sparkles size={12} />
              Bienvenue
            </div>
          </div>

          <h1 className="text-4xl lg:text-5xl font-display font-bold mb-3">
            Bonjour {user?.name?.split(' ')[0] || 'Admin'}
          </h1>
          <p className="text-lg text-white/80 max-w-2xl mb-8">
            Voici un aperçu en temps réel de votre plateforme RestoFlow.
          </p>

          <div className="grid grid-cols-3 gap-4 lg:gap-8 max-w-2xl">
            <div>
              <p className="text-3xl lg:text-4xl font-display font-bold">
                {stats?.totalRestaurants || 0}
              </p>
              <p className="text-sm text-white/70 mt-1">Restaurants</p>
            </div>
            <div>
              <p className="text-3xl lg:text-4xl font-display font-bold">
                {stats?.totalOrders || 0}
              </p>
              <p className="text-sm text-white/70 mt-1">Commandes</p>
            </div>
            <div>
              <p className="text-3xl lg:text-4xl font-display font-bold">
                {(stats?.totalRevenue || 0).toFixed(0)} DT
              </p>
              <p className="text-sm text-white/70 mt-1">Chiffre d'affaires</p>
            </div>
          </div>
        </div>
      </motion.div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Period Filter */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="w-8 h-1 bg-gradient-brand rounded-full" />
          <span className="text-xs font-bold uppercase tracking-wider text-brand-500">
            Vue d'ensemble
          </span>
        </div>
        <div className="flex bg-white rounded-xl border border-ink-200 p-1 shadow-sm">
          {periods.map((p) => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                period === p.value
                  ? 'bg-gradient-brand text-white shadow-md'
                  : 'text-ink-600 hover:bg-ink-50'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Grid 1 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Clients" value={stats?.totalClients || 0} color="blue" delay={0} subtitle="Inscrits" />
        <StatCard icon={Store} label="Restaurants" value={stats?.totalRestaurants || 0} color="violet" delay={0.05} subtitle={`${stats?.activeRestaurants || 0} actifs`} />
        <StatCard icon={Truck} label="Livreurs" value={stats?.totalLivreurs || 0} color="cyan" delay={0.1} />
        <StatCard icon={ShoppingBag} label="Commandes" value={stats?.totalOrders || 0} color="coral" delay={0.15} subtitle={`${stats?.pendingOrders || 0} en attente`} />
      </div>

      {/* Stats Grid 2 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard icon={DollarSign} label="CA total" value={`${(stats?.totalRevenue || 0).toFixed(0)} DT`} color="emerald" delay={0.2} subtitle="Toutes périodes" />
        <StatCard icon={TrendingUp} label="CA ce mois" value={`${(stats?.monthRevenue || 0).toFixed(0)} DT`} color="amber" delay={0.25} subtitle={`${(stats?.todayRevenue || 0).toFixed(0)} DT aujourd'hui`} />
        <StatCard icon={Percent} label="Commission admin" value={`${(stats?.commissionTotal || 0).toFixed(0)} DT`} color="violet" delay={0.3} subtitle={`${stats?.commissionRate || 12}% des commandes livrées`} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl p-6 border border-ink-100 shadow-card"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-display font-bold text-xl">Commandes par jour</h3>
              <p className="text-sm text-ink-500">30 derniers jours</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center">
              <Activity size={20} className="text-brand-500" />
            </div>
          </div>

          {ordersData.length === 0 ? (
            <div className="h-[280px] flex items-center justify-center text-ink-400 text-sm">
              Aucune donnée disponible
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={ordersData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#0EA5E9" strokeWidth={3} name="Commandes" dot={{ fill: '#0EA5E9', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl p-6 border border-ink-100 shadow-card"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-display font-bold text-xl">Revenus par mois</h3>
              <p className="text-sm text-ink-500">12 derniers mois</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center">
              <TrendingUp size={20} className="text-violet-500" />
            </div>
          </div>

          {revenueData.length === 0 ? (
            <div className="h-[280px] flex items-center justify-center text-ink-400 text-sm">
              Aucune donnée disponible
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <Tooltip />
                <Bar dataKey="revenue" fill="#7C3AED" name="Revenus (DT)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </motion.div>
      </div>

      {/* Top Restaurants */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white rounded-2xl p-6 border border-ink-100 shadow-card"
      >
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-8 h-1 bg-gradient-brand rounded-full" />
            <span className="text-xs font-bold uppercase tracking-wider text-brand-500">
              Performances
            </span>
          </div>
          <h3 className="font-display font-bold text-xl">Top 5 restaurants</h3>
        </div>

        {topRestaurants.length === 0 ? (
          <div className="text-center py-8 text-ink-400">
            <Store size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">Aucune donnée</p>
          </div>
        ) : (
          <div className="space-y-3">
            {topRestaurants.map((r, i) => (
              <motion.div
                key={r.restaurantId || i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + i * 0.05 }}
                className="flex items-center gap-4 p-4 rounded-xl bg-ink-50 hover:bg-ink-100 transition-colors"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-display font-bold text-white shadow-md ${
                  i === 0 ? 'bg-gradient-to-br from-amber-400 to-amber-600' :
                  i === 1 ? 'bg-gradient-to-br from-slate-400 to-slate-600' :
                  i === 2 ? 'bg-gradient-to-br from-amber-600 to-orange-700' :
                  'bg-gradient-to-br from-ink-400 to-ink-600'
                }`}>
                  #{i + 1}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-ink-900">{r.name}</p>
                  <p className="text-sm text-ink-500">{r.orders} commande(s)</p>
                </div>
                <div className="text-right">
                  <p className="font-display font-bold text-brand-500">
                    {(r.revenue || 0).toFixed(0)} DT
                  </p>
                  <p className="text-xs text-ink-400">CA généré</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Dashboard;