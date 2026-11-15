import { motion } from 'framer-motion';

const StatCard = ({
  icon: Icon,
  label,
  value,
  trend,
  color = 'primary',
  delay = 0,
}) => {
  const colorClasses = {
    primary: 'from-primary-500 to-primary-700 text-primary-700 bg-primary-50',
    accent: 'from-accent-400 to-accent-600 text-accent-600 bg-accent-50',
    success: 'from-emerald-400 to-emerald-600 text-emerald-700 bg-emerald-50',
    warning: 'from-amber-400 to-amber-600 text-amber-700 bg-amber-50',
    danger: 'from-red-400 to-red-600 text-red-700 bg-red-50',
  };

  const [gradient, textColor, bgColor] = colorClasses[color].split(' ');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="bg-white rounded-2xl border border-cream-200 shadow-card hover:shadow-hover transition-all duration-300 p-6 relative overflow-hidden group"
    >
      {/* Gradient decoration */}
      <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${gradient} opacity-5 rounded-full -mr-16 -mt-16 group-hover:opacity-10 transition-opacity`} />

      <div className="relative">
        <div className={`w-12 h-12 rounded-xl ${bgColor} flex items-center justify-center mb-4`}>
          <Icon size={22} className={textColor} />
        </div>
        <p className="text-sm font-medium text-gray-500 mb-1">{label}</p>
        <p className="text-3xl font-serif font-bold text-dark">{value}</p>
        {trend && (
          <p className={`text-xs font-medium mt-2 ${trend.positive ? 'text-green-600' : 'text-red-600'}`}>
            {trend.positive ? '↑' : '↓'} {trend.value}
          </p>
        )}
      </div>
    </motion.div>
  );
};

export default StatCard;