import { Link } from "react-router-dom";
import AnimatedIcon from "../common/AnimatedIcon";
import Logo from "../common/Logo";
import ThemeToggle from "../common/ThemeToggle";

const STEPS = [
  ["documents", "Upload a PDF", "Lecture slides, a chapter or your own notes."],
  ["flashcards", "Get study material", "Summaries, flashcards, quizzes and cheat sheets."],
  ["progress", "Practise and track", "See what you know and what needs another look."],
];

/* Shared frame for the login and register pages. */
const AuthLayout = ({ title, subtitle, children, footer }) => (
  <div className="min-h-screen bg-neutral-950 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
    <aside className="relative hidden lg:flex flex-col justify-center overflow-hidden bg-sidebar border-r border-neutral-800 p-12 xl:p-20">
      <div className="ambient w-[760px] h-[760px] -left-60 -top-60" aria-hidden="true" />
      <p className="relative font-display text-4xl xl:text-5xl font-extrabold leading-[1.1] text-ink max-w-lg">
        Your notes, <span className="text-primary">ready to be remembered.</span>
      </p>
      <ol className="relative mt-14 space-y-4 max-w-md">
        {STEPS.map(([icon, name, text], i) => (
          <li
            key={name}
            className="icon-host surface lift flex items-center gap-4 p-4 animate-slideUp [animation-fill-mode:both]"
            style={{ animationDelay: `${0.1 + i * 0.1}s` }}
          >
            <span className="icon-tile w-12 h-12">
              <AnimatedIcon name={icon} size={24} ambient={i === 0} />
            </span>
            <div>
              <p className="font-bold text-ink">{name}</p>
              <p className="text-sm text-neutral-400">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </aside>

    <div className="flex flex-col min-h-screen px-5 sm:px-10">
      <div className="flex items-center justify-between py-5">
        <Link to="/" aria-label="Medhira home">
          <Logo />
        </Link>
        <ThemeToggle />
      </div>

      <main className="flex-1 flex items-center justify-center py-8">
        <div className="w-full max-w-sm page-enter">
          <h1 className="text-3xl font-extrabold text-ink">{title}</h1>
          <p className="text-neutral-400 mt-2 mb-8">{subtitle}</p>
          {children}
          <p className="text-sm text-neutral-400 mt-8">{footer}</p>
        </div>
      </main>
    </div>
  </div>
);

export const AuthField = ({ id, label, icon, ...inputProps }) => {
  const Icon = icon;

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-neutral-300 mb-1.5">
        {label}
      </label>
      <div className="relative group">
        <Icon
          size={18}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 group-focus-within:text-primary pointer-events-none"
        />
        <input
          id={id}
          className="w-full h-12 pl-11 pr-4 border border-neutral-700 rounded-xl bg-neutral-900 hover:border-neutral-600 text-ink placeholder-neutral-500 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
          {...inputProps}
        />
      </div>
    </div>
  );
};

export const AuthError = ({ children }) => (
  <p role="alert" className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-400">
    {children}
  </p>
);

export const AuthDivider = () => (
  <div className="flex items-center gap-4 text-sm text-neutral-500">
    <span className="flex-1 border-t border-neutral-700" />
    or
    <span className="flex-1 border-t border-neutral-700" />
  </div>
);

export default AuthLayout;
