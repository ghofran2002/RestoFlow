import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

const colorThemes = {
  blue: {
    bg: 'bg-brand-50',
    text: 'text-brand-600',
    gradient: 'from-brand-400 to-brand-600',
    glow: 'shadow-glow',
  },
  violet: {
    bg: 'bg-violet-50',
    text: 'text-violet-600',
    gradient: 'from-violet-400 to-violet-600',
    glow: 'shadow-glow-violet',
  },
  coral: {
    bg: 'bg-coral-50',
    text: 'text-coral-600',
    gradient: 'from-coral-400 to-coral-600',
    glow: '',
  },
  cyan: {
    bg: 'bg-cyan-50',
    text: 'text-cyan-600',
    gradient: 'from-cyan-400 to-cyan-600',
    glow: '',
  },
  emerald: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-600',
    gradient: 'from-emerald-400 to-emerald-600',
    glow: '',
  },
  amber: {
    bg: 'bg-amber-50',
    text: 'text-amber-600',
    gradient: 'from-amber-400 to-amber-600',
    glow: '',
  },
};

const StatCard = ({
  icon: Icon,
  label,
  value,
  trend,
  color = 'blue',
  delay = 0,
  subtitle,
}) => {
  const theme = colorThemes[color] || colorThemes.blue;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -6 }}
      className="relative bg-white rounded-2xl border border-ink-100 shadow-card hover:shadow-hover transition-all duration-300 p-6 overflow-hidden group"
    >
      {/* Gradient orb decoration */}
      <div
        className={`absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br ${theme.gradient} opacity-10 rounded-full blur-2xl group-hover:opacity-20 transition-opacity`}
      />

      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <div className={`w-12 h-12 rounded-xl ${theme.bg} flex items-center justify-center`}>
            <Icon size={22} className={theme.text} />
          </div>
          {trend && (
            <div
              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold ${
                trend.positive
                  ? 'bg-emerald-50 text-emerald-600'
                  : 'bg-red-50 text-red-600'
              }`}
            >
              {trend.positive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              {trend.value}
            </div>
          )}
        </div>

        <p className="text-sm font-medium text-ink-500 mb-1">{label}</p>
        <p className="text-3xl font-display font-bold text-ink-900">{value}</p>
        {subtitle && (
          <p className="text-xs text-ink-400 mt-2">{subtitle}</p>
        )}
      </div>
    </motion.div>
  );
};

export default StatCard;