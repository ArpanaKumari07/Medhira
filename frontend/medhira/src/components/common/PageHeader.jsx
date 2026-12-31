import AnimatedIcon from "./AnimatedIcon";

const PageHeader = ({ title, subtitle, description, icon, children }) => {
  const sub = subtitle || description;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
      <div className="flex items-center gap-4 min-w-0">
        {icon && (
          <span className="icon-host hidden sm:block">
            <span className="icon-tile w-14 h-14 rounded-2xl">
              <AnimatedIcon name={icon} size={26} play />
            </span>
          </span>
        )}
        <div className="min-w-0">
          <h1 className="text-3xl font-bold text-ink break-words">{title}</h1>
          {sub && <p className="text-neutral-400 mt-1 leading-relaxed">{sub}</p>}
        </div>
      </div>
      {children && <div className="flex items-center gap-3 shrink-0">{children}</div>}
    </div>
  );
};

export default PageHeader;
