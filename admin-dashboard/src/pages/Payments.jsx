import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search, CreditCard, DollarSign, Filter,
  TrendingUp, Wallet, AlertCircle, Receipt,
  Percent,
} from 'lucide-react';
import { paymentsApi } from '../api/payments';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import Input from '../components/ui/Input';
import { settingsApi } from '../api/settings';

const methodLabels = {
  cod: '💵 Cash à la livraison',
  card: '💳 Carte bancaire',
  online: '🌐 En ligne',
};

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [commissionRate, setCommissionRate] = useState(12);
  const [commissionDraft, setCommissionDraft] = useState('12');
  const [savingCommission, setSavingCommission] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [paymentsRes, statsRes] = await Promise.all([
        paymentsApi.list({
          search: search || undefined,
          status: statusFilter || undefined,
          method: methodFilter || undefined,
        }),
        paymentsApi.stats(),
      ]);
      setPayments(paymentsRes.data.payments);
      setStats(statsRes.data.stats);
      const settingsRes = await settingsApi.get();
      const rate = settingsRes.data.settings.commissionRate;
      setCommissionRate(rate);
      setCommissionDraft(String(rate));
    } catch (err) {
      setError('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleSaveCommission = async (e) => {
    e.preventDefault();
    setSavingCommission(true);
    setError('');
    try {
      const rate = Number(commissionDraft);
      await settingsApi.updateCommission(rate);
      setCommissionRate(rate);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur de mise à jour de la commission');
    } finally {
      setSavingCommission(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadData();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <span className="w-8 h-1 bg-gradient-brand rounded-full" />
          <span className="text-xs font-bold uppercase tracking-wider text-brand-500">Finance</span>
        </div>
        <h1 className="text-3xl lg:text-4xl font-display font-bold text-ink-900">Paiements</h1>
        <p className="text-ink-500 mt-1">Historique de toutes les transactions</p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle size={18} /> {error}
        </div>
      )}

      {/* KPIs */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-brand rounded-2xl p-6 text-white shadow-glow">
            <DollarSign size={28} className="mb-3 opacity-80" />
            <p className="text-4xl font-display font-bold">{stats.totalPaid?.toFixed(0) || 0} DT</p>
            <p className="text-sm text-white/70 mt-1">Total payé</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-violet-600 rounded-2xl p-6 text-white shadow-glow">
            <Percent size={28} className="mb-3 opacity-80" />
            <p className="text-4xl font-display font-bold">{stats.commissionTotal?.toFixed(0) || 0} DT</p>
            <p className="text-sm text-white/70 mt-1">Commission admin ({commissionRate}%)</p>
          </motion.div>
          {stats.byMethod?.map((m, i) => (
            <motion.div
              key={m.method}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
              className="bg-white rounded-2xl p-6 border border-ink-100 shadow-card"
            >
              <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center mb-3">
                <CreditCard size={20} className="text-brand-500" />
              </div>
              <p className="text-2xl font-display font-bold text-ink-900">{m.total?.toFixed(0) || 0} DT</p>
              <p className="text-sm text-ink-500 mt-1">{methodLabels[m.method] || m.method}</p>
              <p className="text-xs text-ink-400 mt-1">{m.count} transaction(s)</p>
            </motion.div>
          ))}
        </div>
      )}

      <form
        onSubmit={handleSaveCommission}
        className="flex flex-wrap items-end gap-3 bg-white rounded-2xl p-5 border border-ink-100 shadow-card"
      >
        <Input
          label="Commission globale"
          type="number"
          min="0"
          max="100"
          step="0.01"
          value={commissionDraft}
          onChange={(e) => setCommissionDraft(e.target.value)}
          className="w-48"
          required
        />
        <Button type="submit" icon={Percent} loading={savingCommission}>
          Enregistrer
        </Button>
        <p className="text-sm text-ink-500 pb-2">
          Appliquée aux commandes livrées
        </p>
      </form>

      {/* Filters */}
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
          onChange={(e) => { setStatusFilter(e.target.value); setTimeout(loadData, 100); }}
          className="px-4 py-3 rounded-xl border border-ink-200 bg-white font-medium focus:border-brand-500"
        >
          <option value="">Tous statuts</option>
          <option value="paid">Payé</option>
          <option value="pending">En attente</option>
          <option value="failed">Échoué</option>
          <option value="cod">Cash à la livraison</option>
        </select>
        <select
          value={methodFilter}
          onChange={(e) => { setMethodFilter(e.target.value); setTimeout(loadData, 100); }}
          className="px-4 py-3 rounded-xl border border-ink-200 bg-white font-medium focus:border-brand-500"
        >
          <option value="">Toutes méthodes</option>
          <option value="cod">Cash</option>
          <option value="card">Carte</option>
          <option value="online">En ligne</option>
        </select>
        <Button type="submit" icon={Filter}>Filtrer</Button>
      </form>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-16 h-16 border-4 border-brand-100 border-t-brand-500 rounded-full animate-spin" />
        </div>
      ) : payments.length === 0 ? (
        <EmptyState icon={Receipt} title="Aucun paiement" description="Les transactions apparaîtront ici." />
      ) : (
        <div className="bg-white rounded-2xl border border-ink-100 shadow-card overflow-hidden">
          <table className="w-full">
            <thead className="bg-ink-50 border-b border-ink-100">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-bold uppercase text-ink-500">Référence</th>
                <th className="text-left px-6 py-3 text-xs font-bold uppercase text-ink-500">Client</th>
                <th className="text-left px-6 py-3 text-xs font-bold uppercase text-ink-500">Restaurant</th>
                <th className="text-left px-6 py-3 text-xs font-bold uppercase text-ink-500">Montant</th>
                <th className="text-left px-6 py-3 text-xs font-bold uppercase text-ink-500">Commission</th>
                <th className="text-left px-6 py-3 text-xs font-bold uppercase text-ink-500">Méthode</th>
                <th className="text-left px-6 py-3 text-xs font-bold uppercase text-ink-500">Date</th>
                <th className="text-left px-6 py-3 text-xs font-bold uppercase text-ink-500">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {payments.map((p) => (
                <tr key={p._id} className="hover:bg-ink-50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-mono text-sm font-bold text-ink-900">{p.orderNumber}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-sm">{p.client?.name}</p>
                    <p className="text-xs text-ink-500">{p.client?.email}</p>
                  </td>
                  <td className="px-6 py-4 text-sm">{p.restaurant?.name || '—'}</td>
                  <td className="px-6 py-4">
                    <span className="font-display font-bold text-brand-500 text-lg">{p.amount} DT</span>
                  </td>
                  <td className="px-6 py-4">
                    {p.commissionAmount != null ? (
                      <>
                        <span className="font-display font-bold text-violet-600">{p.commissionAmount} DT</span>
                        <p className="text-xs text-ink-400">{p.commissionRate}%</p>
                      </>
                    ) : (
                      <span className="text-ink-400">—</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm">{methodLabels[p.method] || p.method}</td>
                  <td className="px-6 py-4 text-sm text-ink-500">
                    {new Date(p.createdAt).toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    <Badge status={p.status} dot />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Payments;