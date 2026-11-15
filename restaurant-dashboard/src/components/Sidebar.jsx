import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, UtensilsCrossed, Receipt, Users,
  Wallet, Gift, Settings, LogOut, ChefHat,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/menu', label: 'Menu', icon: UtensilsCrossed },
  { path: '/orders', label: 'Commandes', icon: Receipt },
  { path: '/clients', label: 'Clients', icon: Users },
  { path: '/wallet', label: 'Wallet', icon: Wallet },
  { path: '/promotions', label: 'Promotions', icon: Gift },
  { path: '/profile', label: 'Profil', icon: Settings },
];

const Sidebar = ({ mobileMenuOpen, onClose }) => {
  const { logout } = useAuth();

  return (
    <>
      {/* Overlay mobile */}
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-dark/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed lg:static top-0 left-0 z-50
          w-72 min-h-screen flex flex-col
          bg-gradient-to-b from-dark-900 to-primary-900
          transform transition-transform duration-300 ease-out
          ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Logo */}
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-accent-500 to-primary-700 flex items-center justify-center shadow-lg">
              <ChefHat size={22} className="text-white" />
            </div>
            <div>
              <h1 className="text-xl font-serif font-bold text-white">RestoFlow</h1>
              <p className="text-xs text-white/50 font-medium">Restaurant Panel</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <p className="px-4 text-xs font-bold uppercase tracking-wider text-white/30 mb-3 mt-2">
            Menu principal
          </p>
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `group flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 relative ${
                  isActive
                    ? 'bg-white/10 text-white shadow-inner'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-accent-400 to-accent-600 rounded-r-full"
                    />
                  )}
                  <item.icon
                    size={20}
                    className={isActive ? 'text-accent-400' : 'text-white/60 group-hover:text-white/90'}
                  />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-white/10">
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-red-300 hover:text-white hover:bg-red-500/20 transition-all duration-200"
          >
            <LogOut size={20} />
            <span>Déconnexion</span>
          </button>
          <p className="text-center text-xs text-white/30 mt-4">
            © 2026 RestoFlow
          </p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;