/* The mark is drawn from the Devanagari letter "म" (ma), hanging from its headline bar. */
export const LogoMark = ({ className = "w-9 h-9" }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
    <rect width="32" height="32" rx="8" className="fill-primary" />
    <path
      d="M6 9h20M10.5 9v9.5M22 9v15M22 18.5H10.5a2.6 2.6 0 1 0 2.6 2.6"
      fill="none"
      className="stroke-on-primary"
      strokeWidth="2.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const Logo = ({ className = "" }) => (
  <span className={`inline-flex items-center gap-2.5 ${className}`}>
    <LogoMark />
    <span className="font-display text-[22px] font-bold leading-none tracking-tight text-ink pt-0.5">
      Medhira
    </span>
  </span>
);

export default Logo;
