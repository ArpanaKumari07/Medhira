const AnalyticsCard = ({ title, subtitle, action, children, className = "" }) => (
  <section className={`surface p-5 sm:p-6 h-full flex flex-col ${className}`}>
    <header className="flex flex-wrap items-start justify-between gap-3 mb-5">
      <div>
        <h2 className="text-lg font-bold text-ink">{title}</h2>
        {subtitle && <p className="text-sm text-neutral-400 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </header>
    <div className="flex-1 min-h-0">{children}</div>
  </section>
);

export default AnalyticsCard;
