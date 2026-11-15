import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Inbox, CheckCircle, XCircle, Clock,
  Store, Coins, AlertCircle,
} from 'lucide-react';
import { walletApi } from '../api/wallet';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';

const WalletRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [statusFilter, setStatusFilter] = useState('pending');

  const loadRequests = async () => {
    setLoading(true);
    try {
      const { data } = await walletApi.listAllRequests(statusFilter || undefined);
      setRequests(data.requests || []);
    } catch (err) {
      setError('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadRequests(); }, [statusFilter]);

  const handleApprove = async (id) => {
    if (!window.confirm('Approuver cette recharge ?')) return;
    try {
      await walletApi.approveRequest(id);
      setSuccess('✅ Demande approuvée ! Points crédités.');
      loadRequests();
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur');
    }
  };

  const handleReject = async (id) => {
    const reason = window.prompt('Raison du rejet ?');
    if (!reason) return;
    try {
      await walletApi.rejectRequest(id, reason);
      setSuccess('Demande rejetée.');
      loadRequests();
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-8 h-1 bg-gradient-brand rounded-full" />
            <span className="text-xs font-bold uppercase tracking-wider text-brand-500">Finance</span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-display font-bold text-ink-900">Demandes de recharge</h1>
          <p className="text-ink-500 mt-1">Validez les demandes de points des restaurants</p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-3 rounded-xl border border-ink-200 bg-white font-medium focus:border-brand-500"
        >
          <option value="">Toutes</option>
          <option value="pending">En attente</option>
          <option value="approved">Approuvées</option>
          <option value="rejected">Rejetées</option>
        </select>
      </div>

      {success && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2"
        >
          <CheckCircle size={18} /> {success}
        </motion.div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle size={18} /> {error}
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-16 h-16 border-4 border-brand-100 border-t-brand-500 rounded-full animate-spin" />
        </div>
      ) : requests.length === 0 ? (
        <EmptyState icon={Inbox} title="Aucune demande" description="Les demandes de recharge apparaîtront ici." />
      ) : (
        <div className="space-y-3">
          {requests.map((r, i) => (
            <motion.div
              key={r._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="bg-white rounded-2xl p-5 border border-ink-100 shadow-card"
            >
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-3 flex-1 min-w-[200px]">
                  <div className="w-12 h-12 rounded-xl bg-brand-50 flex items-center justify-center">
                    <Store size={20} className="text-brand-500" />
                  </div>
                  <div>
                    <p className="font-semibold text-ink-900">{r.restaurantId?.name}</p>
                    <p className="text-xs text-ink-500">{r.restaurantId?.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Coins size={18} className="text-amber-500" />
                  <span className="font-display font-bold text-xl text-brand-500">{r.amount}</span>
                  <span className="text-sm text-ink-500">points</span>
                </div>

                <div className="text-sm text-ink-500 max-w-xs truncate">
                  {r.note || '—'}
                </div>

                <div className="text-xs text-ink-400">
                  {new Date(r.createdAt).toLocaleString()}
                </div>

                <Badge status={r.status} dot />

                {r.status === 'pending' ? (
                  <div className="flex gap-2 ml-auto">
                    <button
                      onClick={() => handleApprove(r._id)}
                      className="px-4 py-2 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 text-sm font-bold flex items-center gap-1"
                    >
                      <CheckCircle size={14} /> Approuver
                    </button>
                    <button
                      onClick={() => handleReject(r._id)}
                      className="px-4 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-sm font-bold flex items-center gap-1"
                    >
                      <XCircle size={14} /> Rejeter
                    </button>
                  </div>
                ) : (
                  <span className="text-xs text-ink-400 ml-auto">
                    {r.reviewedBy?.name ? `Traité par ${r.reviewedBy.name}` : ''}
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default WalletRequests;