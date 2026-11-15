import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Wallet, TrendingUp, Store, Coins, Plus, Search,
  AlertCircle, ArrowUpRight,
} from 'lucide-react';
import { restaurantsApi } from '../api/restaurants';
import { pointsApi } from '../api/points';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';

const Points = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [walletData, setWalletData] = useState(null);
  const [creditAmount, setCreditAmount] = useState('');
  const [creditNote, setCreditNote] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await restaurantsApi.list({ limit: 100 });
      setRestaurants(data.items);
    } catch (err) {
      setError('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const totalPoints = restaurants.reduce((sum, r) => sum + (r.walletId?.balance || 0), 0);
  const avgPoints = restaurants.length > 0 ? Math.round(totalPoints / restaurants.length) : 0;

  const filtered = restaurants.filter((r) => {
    if (!search) return true;
    return r.name.toLowerCase().includes(search.toLowerCase());
  });

  const openManage = async (r) => {
    setSelected(r);
    setCreditAmount('');
    setCreditNote('');
    setWalletData(null);
    try {
      const { data } = await pointsApi.getWallet(r._id);
      setWalletData(data);
    } catch {}
  };

  const handleCredit = async (e) => {
    e.preventDefault();
    if (!creditAmount || creditAmount <= 0) return;
    setActionLoading(true);
    try {
      await pointsApi.creditPoints(selected._id, Number(creditAmount), creditNote);
      const { data } = await pointsApi.getWallet(selected._id);
      setWalletData(data);
      setCreditAmount('');
      setCreditNote('');
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <span className="w-8 h-1 bg-gradient-brand rounded-full" />
          <span className="text-xs font-bold uppercase tracking-wider text-brand-500">Finance</span>
        </div>
        <h1 className="text-3xl lg:text-4xl font-display font-bold text-ink-900">Gestion des points</h1>
        <p className="text-ink-500 mt-1">Supervisez et créditez les portefeuilles des restaurants</p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle size={18} /> {error}
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-brand rounded-2xl p-6 text-white shadow-glow">
          <Store size={28} className="mb-3 opacity-80" />
          <p className="text-4xl font-display font-bold">{restaurants.length}</p>
          <p className="text-sm text-white/70 mt-1">Restaurants</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white rounded-2xl p-6 border border-ink-100 shadow-card">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center mb-3">
            <Coins size={20} className="text-amber-600" />
          </div>
          <p className="text-4xl font-display font-bold text-ink-900">{totalPoints}</p>
          <p className="text-sm text-ink-500 mt-1">Points en circulation</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-2xl p-6 border border-ink-100 shadow-card">
          <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center mb-3">
            <TrendingUp size={20} className="text-violet-600" />
          </div>
          <p className="text-4xl font-display font-bold text-ink-900">{avgPoints}</p>
          <p className="text-sm text-ink-500 mt-1">Moyenne / restaurant</p>
        </motion.div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher un restaurant..."
          className="w-full pl-12 pr-4 py-3 rounded-xl border border-ink-200 bg-white text-ink-900 placeholder:text-ink-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
        />
      </div>

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-16 h-16 border-4 border-brand-100 border-t-brand-500 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-ink-100 shadow-card overflow-hidden">
          <table className="w-full">
            <thead className="bg-ink-50 border-b border-ink-100">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-bold uppercase text-ink-500">Restaurant</th>
                <th className="text-left px-6 py-3 text-xs font-bold uppercase text-ink-500">Statut</th>
                <th className="text-left px-6 py-3 text-xs font-bold uppercase text-ink-500">Solde</th>
                <th className="text-right px-6 py-3 text-xs font-bold uppercase text-ink-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {filtered.map((r) => (
                <tr key={r._id} className="hover:bg-ink-50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-semibold">{r.name}</p>
                    <p className="text-xs text-ink-500">{r.address?.city}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-bold ${r.status === 'active' ? 'text-emerald-600' : 'text-ink-500'}`}>
                      {r.status === 'active' ? '● Actif' : r.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-display font-bold text-brand-500 text-lg">{r.walletId?.balance || 0}</span>
                    <span className="text-xs text-ink-500 ml-1">pts</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => openManage(r)}
                      className="px-4 py-2 rounded-lg bg-brand-50 text-brand-600 hover:bg-brand-100 text-xs font-bold"
                    >
                      Gérer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {selected && (
        <Modal isOpen onClose={() => setSelected(null)} title={selected.name}>
          <div className="p-6 space-y-6">
            <div className="bg-gradient-brand rounded-2xl p-6 text-white">
              <p className="text-xs text-white/70 mb-1">Solde actuel</p>
              <p className="text-5xl font-display font-bold">{walletData ? walletData.wallet.balance : '...'}</p>
              <p className="text-sm text-white/70">points</p>
            </div>

            <form onSubmit={handleCredit} className="space-y-3">
              <Input label="Points à créditer" type="number" min="1" value={creditAmount} onChange={(e) => setCreditAmount(e.target.value)} required />
              <Input label="Note (optionnel)" value={creditNote} onChange={(e) => setCreditNote(e.target.value)} />
              <Button type="submit" loading={actionLoading} icon={Plus} className="w-full">
                Créditer
              </Button>
            </form>

            {walletData?.movements?.length > 0 && (
              <div>
                <p className="font-display font-bold mb-3">Historique</p>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {walletData.movements.map((m) => (
                    <div key={m._id} className="flex justify-between items-center p-3 bg-ink-50 rounded-lg">
                      <div>
                        <p className="text-sm font-medium capitalize">{m.reason.replace('_', ' ')}</p>
                        <p className="text-xs text-ink-500">{new Date(m.createdAt).toLocaleString()}</p>
                      </div>
                      <p className={`font-display font-bold ${m.type === 'credit' ? 'text-emerald-600' : 'text-red-600'}`}>
                        {m.type === 'credit' ? '+' : '-'}{m.amount}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Points;