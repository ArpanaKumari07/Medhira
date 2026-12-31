import { chartTheme } from "./chartTheme";

/* rows: [{ label, value, color }] */
const ChartTooltip = ({ title, rows }) => (
  <div style={chartTheme.tooltipStyle} className="shadow-xl min-w-[140px]">
    <p className="font-semibold text-ink mb-1.5">{title}</p>
    {rows.map(({ label, value, color }) => (
      <p key={label} className="flex items-center gap-2 text-neutral-400 leading-6">
        <span className="w-2 h-2 rounded-full" style={{ background: color }} />
        {label}
        <span className="ml-auto pl-4 font-semibold text-ink tabular-nums">{value}</span>
      </p>
    ))}
  </div>
);

export default ChartTooltip;
