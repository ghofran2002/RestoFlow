const variants = {
  pending:   'bg-yellow-50 text-yellow-700 border-yellow-200',
  accepted:  'bg-blue-50 text-blue-700 border-blue-200',
  preparing: 'bg-purple-50 text-purple-700 border-purple-200',
  ready:     'bg-indigo-50 text-indigo-700 border-indigo-200',
  in_delivery: 'bg-orange-50 text-orange-700 border-orange-200',
  delivered: 'bg-green-50 text-green-700 border-green-200',
  refused:   'bg-red-50 text-red-700 border-red-200',
  cancelled: 'bg-gray-50 text-gray-700 border-gray-200',
  active:    'bg-green-50 text-green-700 border-green-200',
  paused:    'bg-yellow-50 text-yellow-700 border-yellow-200',
  blocked:   'bg-red-50 text-red-700 border-red-200',
  approved:  'bg-green-50 text-green-700 border-green-200',
  rejected:  'bg-red-50 text-red-700 border-red-200',
  default:   'bg-cream-200 text-dark border-cream-300',
};

const Badge = ({ status, children, className = '', dot = false }) => {
  const variant = variants[status] || variants.default;
  const label = children || (status ? status.replace('_', ' ') : '');

  return (
    <span
      className={`
        inline-flex items-center gap-1.5 px-3 py-1 rounded-full
        text-xs font-semibold capitalize border
        ${variant}
        ${className}
      `}
    >
      {dot && (
        <span
          className={`
            w-1.5 h-1.5 rounded-full
            ${status === 'delivered' || status === 'active' || status === 'approved' ? 'bg-green-600' : ''}
            ${status === 'pending' || status === 'paused' ? 'bg-yellow-600' : ''}
            ${status === 'blocked' || status === 'rejected' || status === 'refused' ? 'bg-red-600' : ''}
            ${!['delivered', 'active', 'approved', 'pending', 'paused', 'blocked', 'rejected', 'refused'].includes(status) ? 'bg-blue-600' : ''}
          `}
        />
      )}
      {label}
    </span>
  );
};

export default Badge;