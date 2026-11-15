const variants = {
  pending:   'bg-amber-100 text-amber-700',
  accepted:  'bg-blue-100 text-blue-700',
  preparing: 'bg-violet-100 text-violet-700',
  ready:     'bg-cyan-100 text-cyan-700',
  in_delivery: 'bg-coral-100 text-coral-700',
  delivered: 'bg-emerald-100 text-emerald-700',
  refused:   'bg-red-100 text-red-700',
  cancelled: 'bg-ink-100 text-ink-700',
  active:    'bg-emerald-100 text-emerald-700',
  paused:    'bg-amber-100 text-amber-700',
  blocked:   'bg-red-100 text-red-700',
  approved:  'bg-emerald-100 text-emerald-700',
  rejected:  'bg-red-100 text-red-700',
  default:   'bg-ink-100 text-ink-700',
};

const Badge = ({ status, children, className = '', dot = false }) => {
  const variant = variants[status] || variants.default;
  const label = children || (status ? status.replace('_', ' ') : '');

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${variant} ${className}`}>
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />}
      {label}
    </span>
  );
};

export default Badge;