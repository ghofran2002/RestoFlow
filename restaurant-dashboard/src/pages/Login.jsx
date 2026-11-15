import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, ArrowRight, ChefHat, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const loggedUser = await login(email, password);

      if (loggedUser.role !== 'admin' && loggedUser.role !== 'restaurant_admin') {
        localStorage.removeItem('restoflow_token');
        localStorage.removeItem('restoflow_user');
        setError("Ce compte n'est pas autorisé sur cette plateforme.");
        setLoading(false);
        return;
      }

      const redirect = location.state?.from?.pathname || '/';
      navigate(redirect, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Identifiants incorrects. Vérifiez votre email et mot de passe."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-cream-100">
      {/* ─── Left: Image / Branding ────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-primary-900 via-primary-800 to-dark"
      >
        {/* Decorative circles */}
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-accent-500/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-primary-500/20 blur-3xl" />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          {/* Logo top */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-400 to-accent-600 flex items-center justify-center shadow-2xl">
              <ChefHat size={26} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-serif font-bold text-white">RestoFlow</h1>
              <p className="text-sm text-white/50">Restaurant Management</p>
            </div>
          </div>

          {/* Center text */}
          <div className="max-w-md">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="text-5xl font-serif font-bold text-white leading-tight mb-6"
            >
              Gérez votre restaurant
              <span className="block text-accent-400 mt-2">avec élégance.</span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="text-lg text-white/70 leading-relaxed"
            >
              Une plateforme complète pour gérer vos menus, commandes et clients
              en temps réel.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.6 }}
              className="flex items-center gap-8 mt-10 pt-8 border-t border-white/10"
            >
              <div>
                <p className="text-3xl font-serif font-bold text-accent-400">+500</p>
                <p className="text-sm text-white/50 mt-1">Restaurants</p>
              </div>
              <div>
                <p className="text-3xl font-serif font-bold text-accent-400">+10K</p>
                <p className="text-sm text-white/50 mt-1">Commandes/jour</p>
              </div>
              <div>
                <p className="text-3xl font-serif font-bold text-accent-400">4.9★</p>
                <p className="text-sm text-white/50 mt-1">Satisfaction</p>
              </div>
            </motion.div>
          </div>

          {/* Footer */}
          <p className="text-sm text-white/30">
            © 2026 RestoFlow. Tous droits réservés.
          </p>
        </div>
      </motion.div>

      {/* ─── Right: Login Form ─────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="flex-1 flex items-center justify-center p-6 lg:p-12"
      >
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-10">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-700 to-primary-900 flex items-center justify-center shadow-lg">
              <ChefHat size={24} className="text-white" />
            </div>
            <h1 className="text-2xl font-serif font-bold text-dark">RestoFlow</h1>
          </div>

          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              <span className="decorative-line" />
              <span className="text-xs font-bold uppercase tracking-wider text-primary-700">
                Espace Restaurant
              </span>
            </div>
            <h2 className="text-4xl font-serif font-bold text-dark mb-2">
              Bon retour<span className="text-primary-700">.</span>
            </h2>
            <p className="text-gray-500">
              Connectez-vous pour accéder à votre tableau de bord.
            </p>
          </div>

          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200"
            >
              <AlertCircle size={20} className="text-red-600 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-red-700">{error}</p>
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-dark mb-2">
                Adresse email
              </label>
              <div className="relative">
                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="username"
                  placeholder="vous@restaurant.com"
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-cream-300 bg-white
                             text-dark placeholder:text-gray-400
                             focus:border-primary-700 focus:ring-2 focus:ring-primary-200
                             transition-all duration-200"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-semibold text-dark">
                  Mot de passe
                </label>
              </div>
              <div className="relative">
                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="w-full pl-12 pr-12 py-3.5 rounded-xl border border-cream-300 bg-white
                             text-dark placeholder:text-gray-400
                             focus:border-primary-700 focus:ring-2 focus:ring-primary-200
                             transition-all duration-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary-700 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-4 rounded-xl
                         bg-gradient-to-r from-primary-700 to-primary-800 text-white
                         font-semibold shadow-premium hover:shadow-hover
                         disabled:opacity-60 disabled:cursor-not-allowed
                         transition-all duration-300"
            >
              {loading ? (
                <>
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Connexion...
                </>
              ) : (
                <>
                  Se connecter
                  <ArrowRight size={18} />
                </>
              )}
            </motion.button>
          </form>

          {/* Demo accounts */}
          <div className="mt-8 p-5 rounded-2xl bg-cream-50 border border-cream-200">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
              🔐 Comptes de démonstration
            </p>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Owner Chez Ali</span>
                <code className="text-xs bg-white px-2 py-1 rounded border border-cream-300 text-primary-700">
                  owner.chezali@restoflow.com
                </code>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Mot de passe</span>
                <code className="text-xs bg-white px-2 py-1 rounded border border-cream-300 text-primary-700">
                  owner1234
                </code>
              </div>
            </div>
          </div>

          {/* Footer */}
          <p className="mt-8 text-center text-sm text-gray-500">
            En vous connectant, vous acceptez nos conditions d'utilisation.
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;