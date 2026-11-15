const SectionTitle = ({ label, title, subtitle, align = 'left' }) => {
  const alignment = align === 'center' ? 'text-center items-center' : 'text-left items-start';

  return (
    <div className={`flex flex-col ${alignment} mb-6`}>
      {label && (
        <div className="flex items-center gap-2 mb-2">
          <span className="decorative-line" />
          <span className="text-xs font-bold uppercase tracking-wider text-primary-700">
            {label}
          </span>
        </div>
      )}
      <h2 className="section-title">{title}</h2>
      {subtitle && (
        <p className="section-subtitle">{subtitle}</p>
      )}
    </div>
  );
};

export default SectionTitle;