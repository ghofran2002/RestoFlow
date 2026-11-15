import { motion } from 'framer-motion';

const EmptyState = ({
  icon: Icon,
  title,
  description,
  action,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center py-16 px-6 text-center"
    >
      {Icon && (
        <div className="w-20 h-20 rounded-full bg-primary-50 flex items-center justify-center mb-5">
          <Icon size={36} className="text-primary-700" />
        </div>
      )}
      <h3 className="text-xl font-serif font-bold text-dark mb-2">
        {title || 'Rien par ici'}
      </h3>
      {description && (
        <p className="text-gray-500 text-sm max-w-md mb-6">
          {description}
        </p>
      )}
      {action}
    </motion.div>
  );
};

export default EmptyState;