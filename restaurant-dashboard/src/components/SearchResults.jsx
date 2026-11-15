import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  UtensilsCrossed, Receipt, User, Search,
  ArrowRight, Loader2,
} from 'lucide-react';

const SearchResults = ({ results, loading, query, onClose }) => {
  const navigate = useNavigate();

  const hasResults =
    results.products.length > 0 ||
    results.orders.length > 0 ||
    results.clients.length > 0;

  if (!query || query.length < 2) return null;

  const handleNavigate = (path) => {
    onClose();
    navigate(path);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-cream-200 overflow-hidden z-50 max-h-[500px] overflow-y-auto"
      >
        {loading ? (
          <div className="p-8 flex items-center justify-center gap-3 text-gray-500">
            <Loader2 size={20} className="animate-spin" />
            <span className="text-sm">Recherche en cours...</span>
          </div>
        ) : !hasResults ? (
          <div className="p-8 text-center">
            <div className="w-12 h-12 rounded-full bg-cream-100 flex items-center justify-center mx-auto mb-3">
              <Search size={20} className="text-gray-400" />
            </div>
            <p className="text-sm font-medium text-dark">Aucun résultat</p>
            <p className="text-xs text-gray-500 mt-1">pour "{query}"</p>
          </div>
        ) : (
          <div className="p-2">
            {/* Products */}
            {results.products.length > 0 && (
              <>
                <p className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-gray-400">
                  Produits
                </p>
                {results.products.map((p) => (
                  <button
                    key={p._id}
                    onClick={() => handleNavigate('/menu')}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-cream-50 transition-colors text-left group"
                  >
                    <div className="w-9 h-9 rounded-lg bg-primary-50 flex items-center justify-center flex-shrink-0">
                      <UtensilsCrossed size={16} className="text-primary-700" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-dark truncate">{p.name}</p>
                      <p className="text-xs text-gray-500">{p.price} DT</p>
                    </div>
                    <ArrowRight
                      size={14}
                      className="text-gray-300 group-hover:text-primary-700 transition-colors"
                    />
                  </button>
                ))}
              </>
            )}

            {/* Orders */}
            {results.orders.length > 0 && (
              <>
                <p className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-gray-400 border-t border-cream-100 mt-2 pt-3">
                  Commandes
                </p>
                {results.orders.map((o) => (
                  <button
                    key={o._id}
                    onClick={() => handleNavigate('/orders')}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-cream-50 transition-colors text-left group"
                  >
                    <div className="w-9 h-9 rounded-lg bg-accent-50 flex items-center justify-center flex-shrink-0">
                      <Receipt size={16} className="text-accent-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-mono font-medium text-dark truncate">
                        {o.orderNumber}
                      </p>
                      <p className="text-xs text-gray-500">{o.clientId?.name}</p>
                    </div>
                    <ArrowRight
                      size={14}
                      className="text-gray-300 group-hover:text-primary-700 transition-colors"
                    />
                  </button>
                ))}
              </>
            )}

            {/* Clients */}
            {results.clients.length > 0 && (
              <>
                <p className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-gray-400 border-t border-cream-100 mt-2 pt-3">
                  Clients
                </p>
                {results.clients.map((c) => (
                  <button
                    key={c.clientId}
                    onClick={() => handleNavigate('/clients')}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-cream-50 transition-colors text-left group"
                  >
                    <div className="w-9 h-9 rounded-lg bg-primary-50 flex items-center justify-center flex-shrink-0">
                      <User size={16} className="text-primary-700" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-dark truncate">{c.name}</p>
                      <p className="text-xs text-gray-500 truncate">{c.email}</p>
                    </div>
                    <ArrowRight
                      size={14}
                      className="text-gray-300 group-hover:text-primary-700 transition-colors"
                    />
                  </button>
                ))}
              </>
            )}
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};

export default SearchResults;