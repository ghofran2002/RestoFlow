import { motion } from 'framer-motion';

const EmptyState = ({ icon: Icon, title, description, action }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center py-16 px-6 text-center bg-white rounded-2xl border border-ink-100"
    >
      {Icon && (
        <div className="w-20 h-20 rounded-full bg-gradient-brand/10 flex items-center justify-center mb-5">
          <Icon size={36} className="text-brand-500" />
        </div>
      )}
      <h3 className="text-xl font-display font-bold text-ink-900 mb-2">
        {title || 'Rien par ici'}
      </h3>
      {description && (
        <p className="text-ink-500 text-sm max-w-md mb-6">{description}</p>
      )}
      {action}
    </motion.div>
  );
};

export default EmptyState;