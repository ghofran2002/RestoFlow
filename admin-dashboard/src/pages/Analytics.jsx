import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3, TrendingUp, Users, Truck,
  Store, Package, Activity,
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { statsApi } from '../api/stats';

const COLORS = ['#0EA5E9', '#7C3AED', '#FF6B35', '#10B981', '#F59E0B'];

const Analytics = () => {
  const [ordersData, setOrdersData] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [customersData, setCustomersData] = useState([]);
  const [topRestaurants, setTopRestaurants] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [deliveryStats, setDeliveryStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      statsApi.ordersPerDay(30),
      statsApi.revenuePerMonth(12),
      statsApi.customerGrowth(12),
      statsApi.topRestaurants(5),
      statsApi.topProducts(5),
      statsApi.deliveries(),
    ])
      .then(([o, r, c, tr, tp, d]) => {
        setOrdersData(o.data.data);
        setRevenueData(r.data.data);
        setCustomersData(c.data.data);
        setTopRestaurants(tr.data.data);
        setTopProducts(tp.data.data);
        setDeliveryStats(d.data.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-16 h-16 border-4 border-brand-100 border-t-brand-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <span className="w-8 h-1 bg-gradient-brand rounded-full" />
          <span className="text-xs font-bold uppercase tracking-wider text-brand-500">
            Analytics
          </span>
        </div>
        <h1 className="text-3xl lg:text-4xl font-display font-bold text-ink-900">
          Statistiques & Analytics
        </h1>
        <p className="text-ink-500 mt-1">Analysez les performances de votre plateforme</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-brand rounded-2xl p-6 text-white shadow-glow">
          <Truck size={28} className="mb-3 opacity-80" />
          <p className="text-4xl font-display font-bold">{deliveryStats?.total || 0}</p>
          <p className="text-sm text-white/70 mt-1">Livraisons totales</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white rounded-2xl p-6 border border-ink-100 shadow-card">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center mb-3">
            <TrendingUp size={20} className="text-emerald-600" />
          </div>
          <p className="text-4xl font-display font-bold text-ink-900">{deliveryStats?.delivered || 0}</p>
          <p className="text-sm text-ink-500 mt-1">Livrées avec succès</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-2xl p-6 border border-ink-100 shadow-card">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center mb-3">
            <Activity size={20} className="text-amber-600" />
          </div>
          <p className="text-4xl font-display font-bold text-ink-900">{deliveryStats?.active || 0}</p>
          <p className="text-sm text-ink-500 mt-1">En cours</p>
        </motion.div>
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Commandes par jour" subtitle="30 derniers jours" icon={Activity}>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={ordersData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94A3B8' }} />
              <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#0EA5E9" strokeWidth={3} name="Commandes" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Revenus mensuels" subtitle="12 derniers mois" icon={TrendingUp}>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} />
              <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} />
              <Tooltip />
              <Bar dataKey="revenue" fill="#7C3AED" name="Revenus (DT)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Croissance clients" subtitle="12 derniers mois" icon={Users}>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={customersData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} />
              <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#10B981" strokeWidth={3} name="Nouveaux clients" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Top restaurants" subtitle="Par commandes" icon={Store}>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={topRestaurants} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#94A3B8' }} />
              <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11, fill: '#94A3B8' }} />
              <Tooltip />
              <Bar dataKey="orders" fill="#FF6B35" name="Commandes" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Top produits" subtitle="Par quantité vendue" icon={Package}>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={topProducts} dataKey="totalQuantity" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={(e) => e.name}>
                {topProducts.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Commandes vs Revenus" subtitle="Comparaison" icon={BarChart3}>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={ordersData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94A3B8' }} />
              <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#94A3B8' }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: '#94A3B8' }} />
              <Tooltip />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="count" stroke="#0EA5E9" strokeWidth={2} name="Commandes" />
              <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="#10B981" strokeWidth={2} name="Revenus (DT)" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
};

const ChartCard = ({ title, subtitle, icon: Icon, children }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-white rounded-2xl p-6 border border-ink-100 shadow-card"
  >
    <div className="flex items-center justify-between mb-6">
      <div>
        <h3 className="font-display font-bold text-lg text-ink-900">{title}</h3>
        <p className="text-sm text-ink-500">{subtitle}</p>
      </div>
      <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center">
        <Icon size={20} className="text-brand-500" />
      </div>
    </div>
    {children}
  </motion.div>
);

export default Analytics;