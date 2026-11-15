import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu, Search, Bell, Settings, LogOut,
  User, ChevronDown, Plus, ExternalLink,
  CircleDot, Circle, Check,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { restaurantsApi } from '../api/restaurants';
import { notificationsApi } from '../api/notifications';
import { useGlobalSearch } from '../hooks/useGlobalSearch';
import SearchResults from './SearchResults';

const Header = ({ onMenuToggle }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const [restaurant, setRestaurant] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const userMenuRef = useRef(null);
  const notifRef = useRef(null);
  const searchRef = useRef(null);

  // Global search hook
  const { results, loading: searchLoading } = useGlobalSearch(
    restaurant?._id,
    searchQuery
  );

  // Fetch restaurant + notifications
  useEffect(() => {
    (async () => {
      try {
        const r = await restaurantsApi.getMyRestaurant();
        setRestaurant(r);
      } catch {}
    })();
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      const { data } = await notificationsApi.mine();
      setNotifications(data.notifications.slice(0, 5));
      setUnreadCount(data.unreadCount);
    } catch {}
  };

  // Click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchQuery('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // ⌘K shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('global-search-input')?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const handleMarkRead = async (id) => {
    try {
      await notificationsApi.markAsRead(id);
      fetchNotifications();
    } catch {}
  };

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    : 'U';

  const isOnline = restaurant?.status === 'active';

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xl border-b border-cream-200">
      <div className="flex items-center gap-4 px-4 lg:px-8 h-20">
        {/* ─── Left: Menu + Brand ──────────────────────────────── */}
        <div className="flex items-center gap-4 flex-1">
          <button
            onClick={onMenuToggle}
            className="lg:hidden p-2.5 rounded-xl hover:bg-cream-100 transition-colors"
            aria-label="Menu"
          >
            <Menu size={22} className="text-dark" />
          </button>

          <div className="hidden lg:block">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              {restaurant?.name || 'Espace Restaurant'}
            </p>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-serif font-bold text-dark leading-tight">
                Tableau de bord
              </h1>
              {restaurant && (
                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-cream-100">
                  {isOnline ? (
                    <CircleDot size={10} className="text-green-600" />
                  ) : (
                    <Circle size={10} className="text-gray-400" />
                  )}
                  <span className={`text-xs font-semibold ${
                    isOnline ? 'text-green-700' : 'text-gray-500'
                  }`}>
                    {isOnline ? 'En ligne' : 'Hors ligne'}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ─── Center: Global Search ───────────────────────────── */}
        <div className="hidden md:flex flex-1 max-w-md relative" ref={searchRef}>
          <motion.div
            animate={{ scale: searchFocused ? 1.02 : 1 }}
            className={`
              relative w-full rounded-xl transition-all duration-200 border
              ${searchFocused
                ? 'bg-white shadow-lg border-primary-300'
                : 'bg-cream-100 border-transparent'
              }
            `}
          >
            <Search
              size={18}
              className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${
                searchFocused ? 'text-primary-700' : 'text-gray-400'
              }`}
            />
            <input
              id="global-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
              placeholder="Rechercher produits, commandes, clients..."
              className="w-full pl-11 pr-16 py-2.5 bg-transparent border-none outline-none text-sm text-dark placeholder:text-gray-400"
            />
            <kbd className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded-md bg-white border border-cream-200 text-xs font-mono text-gray-500 hidden lg:block">
              ⌘K
            </kbd>
          </motion.div>

          {/* Search results dropdown */}
          {searchQuery.length >= 2 && (
            <SearchResults
              results={results}
              loading={searchLoading}
              query={searchQuery}
              onClose={() => setSearchQuery('')}
            />
          )}
        </div>

        {/* ─── Right: Actions ──────────────────────────────────── */}
        <div className="flex items-center gap-2">
          {/* Quick Action */}
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/menu')}
            className="hidden lg:flex items-center gap-2 px-4 py-2.5 rounded-xl
                       bg-gradient-to-r from-primary-700 to-primary-800 text-white
                       text-sm font-semibold shadow-md hover:shadow-lg
                       transition-all duration-200"
          >
            <Plus size={16} />
            Nouveau plat
          </motion.button>

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2.5 rounded-xl bg-cream-100 hover:bg-cream-200 transition-colors"
            >
              <Bell size={20} className="text-dark" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 bg-primary-700 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </motion.button>

            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="absolute right-0 mt-2 w-96 bg-white rounded-2xl shadow-2xl border border-cream-200 overflow-hidden z-50"
                >
                  <div className="p-4 border-b border-cream-200 flex items-center justify-between">
                    <h3 className="font-serif font-bold text-dark">Notifications</h3>
                    {unreadCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-primary-100 text-primary-700 text-xs font-bold">
                        {unreadCount} non lue{unreadCount > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center text-gray-500 text-sm">
                        Aucune notification
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n._id}
                          onClick={() => !n.isRead && handleMarkRead(n._id)}
                          className={`flex items-start gap-3 p-4 hover:bg-cream-50 cursor-pointer transition-colors border-b border-cream-100 last:border-0 ${
                            !n.isRead ? 'bg-primary-50/40' : ''
                          }`}
                        >
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                            n.isRead ? 'bg-cream-100 text-gray-400' : 'bg-primary-700 text-white'
                          }`}>
                            {n.isRead ? <Check size={16} /> : <Bell size={16} />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm font-semibold truncate ${
                              n.isRead ? 'text-gray-600' : 'text-dark'
                            }`}>
                              {n.title}
                            </p>
                            <p className="text-xs text-gray-500 line-clamp-2">{n.message}</p>
                            <p className="text-xs text-gray-400 mt-1">
                              {new Date(n.createdAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="p-3 bg-cream-50 border-t border-cream-200 text-center">
                    <button
                      onClick={() => { navigate('/notifications'); setShowNotifications(false); }}
                      className="text-sm font-semibold text-primary-700 hover:text-primary-800 flex items-center justify-center gap-1 w-full"
                    >
                      Voir tout <ExternalLink size={14} />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="hidden sm:block w-px h-8 bg-cream-200 mx-1" />

          {/* User Menu */}
          <div className="relative" ref={userMenuRef}>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-3 pl-1 pr-2 py-1 rounded-xl hover:bg-cream-100 transition-colors"
            >
              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-700 to-primary-900 flex items-center justify-center text-white font-bold text-sm shadow-md">
                  {initials}
                </div>
                <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full ring-2 ring-white ${
                  isOnline ? 'bg-green-500' : 'bg-gray-400'
                }`} />
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-semibold text-dark leading-tight">
                  {user?.name?.split(' ')[0] || 'Utilisateur'}
                </p>
                <p className="text-xs text-gray-500">Admin</p>
              </div>
              <ChevronDown
                size={16}
                className={`text-gray-400 hidden sm:block transition-transform duration-200 ${
                  showUserMenu ? 'rotate-180' : ''
                }`}
              />
            </motion.button>

            <AnimatePresence>
              {showUserMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-cream-200 overflow-hidden z-50"
                >
                  <div className="p-5 bg-gradient-to-br from-primary-700 to-primary-900 text-white">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-white font-bold shadow-inner">
                        {initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate">{user?.name}</p>
                        <p className="text-xs text-white/70 truncate">{user?.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <div className={`w-2 h-2 rounded-full ${
                        isOnline ? 'bg-green-300' : 'bg-gray-300'
                      }`} />
                      <span className="text-white/80">
                        {isOnline ? 'En ligne' : 'Hors ligne'}
                      </span>
                    </div>
                  </div>

                  <div className="p-2">
                    <button
                      onClick={() => { navigate('/profile'); setShowUserMenu(false); }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-cream-100 text-left text-sm font-medium text-dark transition-colors"
                    >
                      <User size={18} className="text-gray-500" />
                      Mon profil
                    </button>
                    <button
                      onClick={() => { navigate('/notifications'); setShowUserMenu(false); }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-cream-100 text-left text-sm font-medium text-dark transition-colors"
                    >
                      <Bell size={18} className="text-gray-500" />
                      Notifications
                      {unreadCount > 0 && (
                        <span className="ml-auto px-2 py-0.5 rounded-full bg-primary-100 text-primary-700 text-xs font-bold">
                          {unreadCount}
                        </span>
                      )}
                    </button>
                    <button
                      onClick={() => { navigate('/profile'); setShowUserMenu(false); }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-cream-100 text-left text-sm font-medium text-dark transition-colors"
                    >
                      <Settings size={18} className="text-gray-500" />
                      Paramètres
                    </button>
                    <div className="my-2 border-t border-cream-200" />
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-red-50 text-left text-sm font-medium text-red-600 transition-colors"
                    >
                      <LogOut size={18} />
                      Déconnexion
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;