import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, BarChart3, Store, Users, Truck,
  ShoppingBag, Wallet, CreditCard, Bell, Inbox,
  LogOut, Rocket, ChevronRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navGroups = [
  {
    label: 'Vue d\'ensemble',
    items: [
      { path: '/', label: 'Dashboard', icon: LayoutDashboard },
      { path: '/analytics', label: 'Analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'Gestion',
    items: [
      { path: '/restaurants', label: 'Restaurants', icon: Store },
      { path: '/clients', label: 'Clients', icon: Users },
      { path: '/livreurs', label: 'Livreurs', icon: Truck },
      { path: '/orders', label: 'Commandes', icon: ShoppingBag },
    ],
  },
  {
    label: 'Finance',
    items: [
      { path: '/points', label: 'Points', icon: Wallet },
      { path: '/payments', label: 'Paiements', icon: CreditCard },
      { path: '/wallet-requests', label: 'Demandes recharge', icon: Inbox },
    ],
  },
  {
    label: 'Communication',
    items: [
      { path: '/notifications', label: 'Notifications', icon: Bell },
    ],
  },
];

const Sidebar = ({ mobileMenuOpen, onClose }) => {
  const { logout, user } = useAuth();

  return (
    <>
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-ink-900/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed lg:static top-0 left-0 z-50
          w-72 min-h-screen flex flex-col
          bg-white border-r border-ink-100
          transform transition-transform duration-300 ease-out
          ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Logo */}
        <div className="p-6 border-b border-ink-100">
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={{ rotate: 10, scale: 1.05 }}
              className="w-11 h-11 rounded-xl bg-gradient-brand flex items-center justify-center shadow-glow"
            >
              <Rocket size={22} className="text-white" />
            </motion.div>
            <div>
              <h1 className="text-xl font-display font-bold bg-gradient-brand bg-clip-text text-transparent">
                RestoFlow
              </h1>
              <p className="text-xs text-ink-400 font-semibold uppercase tracking-wider">
                Super Admin
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-6 overflow-y-auto">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-ink-400 mb-2">
                {group.label}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `group flex items-center gap-3 px-4 py-2.5 rounded-xl font-medium transition-all duration-200 relative ${
                        isActive
                          ? 'bg-gradient-brand text-white shadow-glow'
                          : 'text-ink-600 hover:text-ink-900 hover:bg-ink-50'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <item.icon
                          size={18}
                          className={isActive ? 'text-white' : 'text-ink-400 group-hover:text-brand-500'}
                        />
                        <span className="flex-1">{item.label}</span>
                        {isActive && (
                          <ChevronRight size={14} className="text-white/70" />
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* User card + logout */}
        <div className="p-4 border-t border-ink-100 space-y-3">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-ink-50">
            <div className="w-10 h-10 rounded-xl bg-gradient-brand flex items-center justify-center text-white font-bold text-sm shadow-md">
              {user?.name?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-ink-900 truncate">{user?.name || 'Admin'}</p>
              <p className="text-xs text-ink-400 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-medium text-red-500 hover:text-white hover:bg-red-500 transition-all duration-200"
          >
            <LogOut size={18} />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;