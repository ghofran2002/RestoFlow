import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Wallet as WalletIcon, Plus, TrendingUp, TrendingDown,
  AlertCircle, Clock, CheckCircle, XCircle, Coins,
} from 'lucide-react';
import { restaurantsApi } from '../api/restaurants';
import { walletApi } from '../api/wallet';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import EmptyState from '../components/ui/EmptyState';

const Wallet = () => {
  const [restaurant, setRestaurant] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [movements, setMovements] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const r = await restaurantsApi.getMyRestaurant();
      if (!r) {
        setError('Aucun restaurant associé');
        setLoading(false);
        return;
      }
      setRestaurant(r);

      const [walletRes, requestsRes] = await Promise.all([
        restaurantsApi.getWallet(r._id),
        walletApi.listMyRequests(r._id),
      ]);
      setWallet(walletRes.data.wallet);
      setMovements(walletRes.data.movements || []);
      setRequests(requestsRes.data.requests || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-700 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 font-medium">Chargement...</p>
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
            Portefeuille
          </span>
        </div>
        <h1 className="text-3xl lg:text-4xl font-serif font-bold text-dark">
          Wallet & Recharges
        </h1>
        <p className="text-gray-500 mt-1">Gérez vos points et abonnements</p>
      </div>

      {success && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm flex items-center gap-2"
        >
          <CheckCircle size={18} />
          {success}
        </motion.div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Balance card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-900 via-primary-800 to-dark p-8 text-white"
        >
          <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-accent-500/20 blur-3xl" />
          <div className="relative">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
                <Coins size={24} className="text-accent-400" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-white/50 font-bold">
                  Solde disponible
                </p>
                <p className="text-sm text-white/70">Points RestoFlow</p>
              </div>
            </div>
            <p className="text-6xl font-serif font-bold mb-2">
              {wallet?.balance || 0}
            </p>
            <p className="text-white/60">points</p>
            <div className="mt-6 flex items-center gap-2">
              <Badge
                status={restaurant?.status === 'active' ? 'active' : 'blocked'}
                className="!bg-white/10 !text-white !border-white/20"
              />
              <span className="text-xs text-white/50">
                {wallet?.balance > 0 ? '✓ Peut recevoir des commandes' : '⚠ Rechargez pour activer'}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Recharge card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-3xl p-8 border border-cream-200 shadow-card flex flex-col justify-between"
        >
          <div>
            <div className="w-12 h-12 rounded-xl bg-accent-50 flex items-center justify-center mb-4">
              <Plus size={24} className="text-accent-600" />
            </div>
            <h3 className="font-serif font-bold text-xl text-dark mb-2">
              Recharger vos points
            </h3>
            <p className="text-sm text-gray-500 mb-6">
              Faites une demande de recharge. L'administrateur validera votre demande sous 24h.
            </p>
          </div>
          <Button
            icon={Plus}
            onClick={() => setShowModal(true)}
            className="w-full"
          >
            Nouvelle demande
          </Button>
        </motion.div>
      </div>

      {/* Movements */}
      <div>
        <h2 className="font-serif text-xl font-bold text-dark mb-4">
          Historique des points
        </h2>
        {movements.length === 0 ? (
          <EmptyState
            icon={WalletIcon}
            title="Aucun mouvement"
            description="Vos transactions apparaîtront ici."
          />
        ) : (
          <div className="bg-white rounded-2xl border border-cream-200 shadow-card overflow-hidden">
            {movements.map((m, i) => (
              <motion.div
                key={m._id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.02 }}
                className={`flex items-center gap-4 p-4 ${i !== 0 ? 'border-t border-cream-200' : ''}`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${m.type === 'credit' ? 'bg-green-50' : 'bg-red-50'}`}>
                  {m.type === 'credit' ? (
                    <TrendingUp size={18} className="text-green-600" />
                  ) : (
                    <TrendingDown size={18} className="text-red-600" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-dark capitalize">{m.reason.replace('_', ' ')}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(m.createdAt).toLocaleString()}
                    {m.note && ` · ${m.note}`}
                  </p>
                </div>
                <p className={`font-serif font-bold text-lg ${m.type === 'credit' ? 'text-green-600' : 'text-red-600'}`}>
                  {m.type === 'credit' ? '+' : '-'}{m.amount}
                </p>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Requests */}
      <div>
        <h2 className="font-serif text-xl font-bold text-dark mb-4">
          Mes demandes de recharge
        </h2>
        {requests.length === 0 ? (
          <EmptyState
            icon={Clock}
            title="Aucune demande"
            description="Vos demandes de recharge apparaîtront ici."
          />
        ) : (
          <div className="space-y-3">
            {requests.map((r) => (
              <div
                key={r._id}
                className="bg-white rounded-2xl p-4 border border-cream-200 shadow-card flex items-center gap-4"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  r.status === 'approved' ? 'bg-green-50' :
                  r.status === 'rejected' ? 'bg-red-50' : 'bg-yellow-50'
                }`}>
                  {r.status === 'approved' ? <CheckCircle size={18} className="text-green-600" /> :
                   r.status === 'rejected' ? <XCircle size={18} className="text-red-600" /> :
                   <Clock size={18} className="text-yellow-600" />}
                </div>
                <div className="flex-1">
                  <p className="font-serif font-bold text-dark">{r.amount} points</p>
                  <p className="text-xs text-gray-500">
                    {new Date(r.createdAt).toLocaleString()}
                    {r.note && ` · ${r.note}`}
                  </p>
                </div>
                <Badge status={r.status} dot />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Demander une recharge"
      >
        <RequestForm
          restaurantId={restaurant?._id}
          onClose={() => setShowModal(false)}
          onSuccess={() => {
            setShowModal(false);
            setSuccess('Demande envoyée ! En attente de validation.');
            loadData();
            setTimeout(() => setSuccess(''), 4000);
          }}
        />
      </Modal>
    </div>
  );
};

const RequestForm = ({ restaurantId, onClose, onSuccess }) => {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await walletApi.createRequest({
        restaurantId,
        amount: Number(amount),
        note,
      });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-4">
      {error && <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}
      <Input
        label="Nombre de points"
        type="number"
        min="1"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        required
      />
      <div>
        <label className="block text-sm font-semibold text-dark mb-2">Note (optionnel)</label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          className="input-premium resize-none"
          placeholder="Raison de la recharge..."
        />
      </div>
      <div className="flex gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onClose} className="flex-1">
          Annuler
        </Button>
        <Button type="submit" loading={loading} className="flex-1">
          Envoyer
        </Button>
      </div>
    </form>
  );
};

export default Wallet;