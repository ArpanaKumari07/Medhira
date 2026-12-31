import AnimatedIcon from "../common/AnimatedIcon";
import CountUp from "../common/CountUp";

const StatCard = ({ title, value, suffix, icon, note }) => (
  <div className="icon-host surface lift relative overflow-hidden h-full p-5">
    <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full bg-primary/[0.07]" aria-hidden="true" />
    <div className="relative flex items-start justify-between gap-3">
      <p className="text-sm font-medium text-neutral-400">{title}</p>
      <span className="icon-tile w-10 h-10">
        <AnimatedIcon name={icon} play />
      </span>
    </div>
    <p className="relative font-display text-4xl font-extrabold text-ink leading-none tabular-nums mt-2">
      <CountUp value={value} suffix={suffix} />
    </p>
    <p className="relative text-sm text-neutral-500 mt-3">{note}</p>
  </div>
);

export default StatCard;
