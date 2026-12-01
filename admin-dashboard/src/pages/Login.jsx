
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/logo.jpg';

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

      // 🔥 SÉCURITÉ : Admin Dashboard uniquement pour "admin"
      if (loggedUser.role !== 'admin') {
        // Déconnecter immédiatement
        localStorage.removeItem('restoflow_token');
        localStorage.removeItem('restoflow_user');
        setError(
          "Ce compte est un compte Restaurant. Utilisez l'application Restaurant Dashboard (port 5174)."
        );
        setLoading(false);
        return;
      }

      const redirect = location.state?.from?.pathname || '/';
      navigate(redirect, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || 'Login failed. Check your credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden bg-[#F8FAFC] px-4 py-10">

      {/* Background Decorations */}
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-orange-200/40 rounded-full blur-3xl"></div>
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-slate-300/50 rounded-full blur-3xl"></div>

      <div className="relative w-full max-w-md">

        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-4 bg-white rounded-3xl shadow-xl shadow-slate-200/60 mb-5">
            <img
              src={logo}
              alt="RestoFlow Logo"
              className="h-20 w-auto object-contain"
            />
          </div>

          
        </div>

        {/* Login Card */}
        <div className="bg-white/90 backdrop-blur-xl border border-white rounded-3xl shadow-2xl shadow-slate-200/70 p-7 sm:p-9">

          <div className="mb-7">
            

            <h2 className="text-2xl font-extrabold text-slate-900" style={{ textAlign: 'center' }}>
              Welcome Back
            </h2>

            <p className="text-sm text-slate-500 mt-2">
              Sign in to access your dashboard.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-5 flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-100 text-red-700">
              <span className="text-lg">⚠️</span>
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                Email Address
              </label>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                  ✉
                </span>

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="username"
                  placeholder="admin@globo.com"
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-bold text-slate-700">
                  Password
                </label>
              </div>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                  🔒
                </span>

                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="w-full pl-11 pr-20 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-orange-600 hover:text-orange-700"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 bg-slate-900 hover:bg-orange-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-slate-900/10 hover:shadow-orange-500/20 transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  Signing in...
                </>
              ) : (
                <>
                  Sign In to Dashboard
                  <span className="text-lg">→</span>
                </>
              )}
            </button>
          </form>

          {/* Security Info */}
          <div className="mt-7 pt-6 border-t border-slate-100">
            <div className="flex items-center justify-center gap-2 text-slate-400">
              <span>🔐</span>
              <p className="text-xs">
                Secure administrator authentication
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-7 text-center">
          <p className="text-xs text-slate-400">
            © 2026 GLOBO. All rights reserved.
          </p>
          <p className="text-[11px] text-slate-300 mt-1">
            Smart Delivery • Better Experience
          </p>
        </div>

      </div>
    </div>
  );
};

export default Login;
