import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu, Search, Bell, Settings, LogOut, User,
  ChevronDown, ExternalLink, Check,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { notificationsApi } from '../api/notifications';

const Header = ({ onMenuToggle }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const userMenuRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      const { data } = await notificationsApi.list({ limit: 5 });
      setNotifications(data.items.slice(0, 5));
      const unread = data.items.filter((n) => !n.isRead).length;
      setUnreadCount(unread);
    } catch {}
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    : 'A';

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-ink-100">
      <div className="flex items-center gap-4 px-4 lg:px-8 h-20">
        {/* Left: Menu + Title */}
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuToggle}
            className="lg:hidden p-2.5 rounded-xl hover:bg-ink-100 transition-colors"
          >
            <Menu size={22} className="text-ink-900" />
          </button>
          <div className="hidden lg:block">
            <p className="text-xs font-semibold text-ink-400 uppercase tracking-wider">
              Super Admin
            </p>
            <h1 className="text-lg font-display font-bold text-ink-900">
              Tableau de bord
            </h1>
          </div>
        </div>

        {/* Center: Search */}
        <div className="hidden md:flex flex-1 max-w-md mx-auto">
          <motion.div
            animate={{ scale: searchFocused ? 1.02 : 1 }}
            className={`
              relative w-full rounded-xl transition-all duration-200 border
              ${searchFocused
                ? 'bg-white shadow-glow border-brand-300'
                : 'bg-ink-50 border-transparent'
              }
            `}
          >
            <Search
              size={18}
              className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${
                searchFocused ? 'text-brand-500' : 'text-ink-400'
              }`}
            />
            <input
              type="text"
              placeholder="Rechercher restaurants, clients, commandes..."
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              className="w-full pl-11 pr-16 py-2.5 bg-transparent border-none outline-none text-sm text-ink-900 placeholder:text-ink-400"
            />
            <kbd className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded-md bg-white border border-ink-200 text-xs font-mono text-ink-500 hidden lg:block">
              ⌘K
            </kbd>
          </motion.div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2.5 rounded-xl bg-ink-50 hover:bg-ink-100 transition-colors"
            >
              <Bell size={20} className="text-ink-900" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 bg-coral-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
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
                  className="absolute right-0 mt-2 w-96 bg-white rounded-2xl shadow-2xl border border-ink-100 overflow-hidden z-50"
                >
                  <div className="p-4 border-b border-ink-100 flex items-center justify-between">
                    <h3 className="font-display font-bold text-ink-900">Notifications</h3>
                    {unreadCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-coral-100 text-coral-600 text-xs font-bold">
                        {unreadCount} non lue{unreadCount > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center text-ink-400 text-sm">
                        Aucune notification
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n._id}
                          className={`flex items-start gap-3 p-4 hover:bg-ink-50 cursor-pointer border-b border-ink-100 last:border-0 ${
                            !n.isRead ? 'bg-brand-50/30' : ''
                          }`}
                        >
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                            n.isRead ? 'bg-ink-100 text-ink-400' : 'bg-gradient-brand text-white'
                          }`}>
                            {n.isRead ? <Check size={16} /> : <Bell size={16} />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm font-semibold truncate ${
                              n.isRead ? 'text-ink-600' : 'text-ink-900'
                            }`}>{n.title}</p>
                            <p className="text-xs text-ink-500 line-clamp-2">{n.message}</p>
                            <p className="text-xs text-ink-400 mt-1">
                              {new Date(n.createdAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="p-3 bg-ink-50 border-t border-ink-100 text-center">
                    <button
                      onClick={() => { navigate('/notifications'); setShowNotifications(false); }}
                      className="text-sm font-semibold text-brand-500 hover:text-brand-600 flex items-center justify-center gap-1 w-full"
                    >
                      Voir tout <ExternalLink size={14} />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="hidden sm:block w-px h-8 bg-ink-200 mx-1" />

          {/* User Menu */}
          <div className="relative" ref={userMenuRef}>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-3 pl-1 pr-2 py-1 rounded-xl hover:bg-ink-50 transition-colors"
            >
              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-gradient-brand flex items-center justify-center text-white font-bold text-sm shadow-glow">
                  {initials}
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full ring-2 ring-white" />
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-semibold text-ink-900 leading-tight">
                  {user?.name?.split(' ')[0] || 'Admin'}
                </p>
                <p className="text-xs text-ink-400">Super Admin</p>
              </div>
              <ChevronDown
                size={16}
                className={`text-ink-400 hidden sm:block transition-transform ${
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
                  className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-ink-100 overflow-hidden z-50"
                >
                  <div className="p-5 bg-gradient-brand text-white">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center font-bold">
                        {initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate">{user?.name}</p>
                        <p className="text-xs text-white/70 truncate">{user?.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <div className="w-2 h-2 rounded-full bg-emerald-300" />
                      <span className="text-white/80">En ligne</span>
                    </div>
                  </div>

                  <div className="p-2">
                    <button
                      onClick={() => { navigate('/profile'); setShowUserMenu(false); }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-ink-50 text-left text-sm font-medium text-ink-900"
                    >
                      <User size={18} className="text-ink-400" />
                      Mon profil
                    </button>
                    <button
                      onClick={() => { navigate('/notifications'); setShowUserMenu(false); }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-ink-50 text-left text-sm font-medium text-ink-900"
                    >
                      <Bell size={18} className="text-ink-400" />
                      Notifications
                    </button>
                    <button
                      onClick={() => { navigate('/profile'); setShowUserMenu(false); }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-ink-50 text-left text-sm font-medium text-ink-900"
                    >
                      <Settings size={18} className="text-ink-400" />
                      Paramètres
                    </button>
                    <div className="my-2 border-t border-ink-100" />
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-red-50 text-left text-sm font-medium text-red-600"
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