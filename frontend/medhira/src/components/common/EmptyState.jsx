import { FileText, Plus } from "lucide-react";
import AnimatedIcon from "./AnimatedIcon";
import Button from "./Button";

/* `icon` is an AnimatedIcon name or a Lucide component. */
const EmptyState = ({ onActionClick, title, description, buttonText, icon = FileText }) => {
  const Icon = icon;

  return (
    <div className="relative overflow-hidden flex flex-col items-center justify-center py-16 px-6 text-center rounded-2xl border border-dashed border-neutral-700 animate-fadeIn">
      <div className="ambient w-96 h-96 -top-40" aria-hidden="true" />
      <div className="icon-tile w-16 h-16 rounded-2xl mb-6 relative">
        {typeof icon === "string" ? <AnimatedIcon name={icon} size={30} ambient /> : <Icon size={28} strokeWidth={1.6} />}
      </div>
      <h3 className="relative text-lg font-bold text-ink mb-2">{title}</h3>
      <p className="relative text-sm text-neutral-400 max-w-sm leading-relaxed">{description}</p>
      {buttonText && onActionClick && (
        <Button onClick={onActionClick} className="relative mt-7" icon={<Plus size={16} strokeWidth={2.5} />}>
          {buttonText}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
