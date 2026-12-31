import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import AnimatedIcon from "../components/common/AnimatedIcon";
import Logo from "../components/common/Logo";
import Reveal from "../components/common/Reveal";
import ThemeToggle from "../components/common/ThemeToggle";
import HeroPreview from "../components/landing/HeroPreview";
import WatchDemo from "../components/landing/WatchDemo";

const container = "max-w-7xl mx-auto px-5 sm:px-8";
const heading = "text-3xl sm:text-4xl lg:text-5xl font-bold text-ink leading-[1.1]";
const primaryLink =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-on-primary font-semibold transition-all duration-200 hover:bg-primary-dark hover:shadow-glow active:scale-[0.97]";

const NAV = [
  ["#features", "Features"],
  ["#how-it-works", "How It Works"],
  ["#why-medhira", "Why Medhira"],
];

const STEPS = [
  ["upload", "Upload", "Add a PDF of your slides, a chapter or your notes."],
  ["sparkles", "Process", "Medhira reads the text and picks out what matters."],
  ["flashcards", "Study", "Work through flashcards, quizzes and cheat sheets made from it."],
  ["progress", "Track", "See what you've reviewed and which quizzes need another go."],
];

const OUTPUTS = [
  ["documents", "A summary", "The main points, in a few short paragraphs."],
  ["flashcards", "A flashcard deck", "Questions and answers, marked easy, medium or hard."],
  ["quizzes", "A quiz", "Multiple choice, scored, with the right answers explained."],
  ["cheatsheets", "A cheat sheet", "Key points and definitions, to save as PDF or Markdown."],
];

const REASONS = [
  ["It starts from your material", "Cards, quizzes and answers are made from the PDF you upload, not a generic question bank."],
  ["The document stays in view", "Read, draw, highlight and ask questions without leaving the page you're on."],
  ["You can take it with you", "Export summaries and cheat sheets as PDF, for printing or studying offline."],
  ["You don't study alone", "Share posts, files and comments with other learners in the community."],
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
        scrolled ? "bg-neutral-950/80 backdrop-blur-xl border-neutral-800" : "border-transparent"
      }`}
    >
      <nav aria-label="Main" className={`${container} h-[72px] flex items-center justify-between gap-4`}>
        <Link to="/" aria-label="Medhira home">
          <Logo />
        </Link>
        <div className="hidden md:flex items-center gap-1 text-[15px] font-medium text-neutral-400">
          {NAV.map(([href, text]) => (
            <a key={href} href={href} className="px-4 py-2 rounded-lg hover:text-ink hover:bg-neutral-800/70 transition-colors">
              {text}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <Link to="/login" className="px-3 py-2 font-semibold text-neutral-300 hover:text-ink whitespace-nowrap transition-colors">
            Log In
          </Link>
          <Link to="/register" className={`${primaryLink} hidden sm:inline-flex h-10 px-5`}>
            Sign Up
          </Link>
        </div>
      </nav>
    </header>
  );
};

const FeatureCard = ({ icon, title, text, className = "", delay = 0, children }) => (
  <Reveal delay={delay} className={className}>
    <article className="icon-host surface lift h-full p-6 sm:p-7 flex flex-col">
      <span className="icon-tile mb-5">
        <AnimatedIcon name={icon} size={22} />
      </span>
      <h3 className="text-xl font-bold text-ink">{title}</h3>
      <p className="mt-2 text-neutral-400 leading-relaxed">{text}</p>
      {children}
    </article>
  </Reveal>
);

const Bubble = ({ mine, children }) => (
  <p
    className={`max-w-[85%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed ${
      mine ? "ml-auto bg-primary text-on-primary rounded-br-md" : "bg-neutral-800 text-neutral-200 rounded-bl-md"
    }`}
  >
    {children}
  </p>
);

const LandingPage = () => (
  <div className="bg-neutral-950 overflow-x-clip">
    <Navbar />

    <main>
      {/* Hero */}
      <section className="relative">
        <div className="ambient w-[900px] h-[700px] -top-72 -left-40" aria-hidden="true" />
        <div className={`${container} relative grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] gap-14 lg:gap-10 items-center pt-32 pb-20 lg:pt-36 lg:pb-28`}>
          <div className="page-enter">
            <h1 className="text-[2.75rem] sm:text-6xl xl:text-7xl font-extrabold text-ink leading-[1.04]">
              Learn deeper. <span className="block text-primary">Remember longer.</span>
            </h1>
            <p className="text-lg text-neutral-400 mt-7 max-w-lg leading-relaxed">
              Transform your study materials into intelligent flashcards, interactive quizzes, personalised summaries
              and AI-powered learning experiences.
            </p>
            <div className="flex flex-col sm:flex-row gap-3.5 mt-9">
              <Link to="/register" className={`${primaryLink} group h-[52px] px-7`}>
                Get Started Free
                <ArrowRight size={18} className="transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <WatchDemo className="h-[52px] px-6" />
            </div>
          </div>
          <HeroPreview />
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-16">
        <div className={`${container} py-20 lg:py-28`}>
          <Reveal className="max-w-2xl mb-12">
            <h2 className={heading}>Everything between opening the PDF and passing the exam</h2>
          </Reveal>
          <div className="grid md:grid-cols-2 lg:grid-cols-6 gap-5">
            <FeatureCard
              icon="flashcards"
              title="Flashcards"
              text="Make a deck from any document, star the hard ones and see how much of it you've reviewed."
              className="lg:col-span-3"
            />
            <FeatureCard
              icon="quizzes"
              title="Quizzes"
              text="Choose how many questions you want, then get a score and go through every answer."
              className="lg:col-span-3"
              delay={0.08}
            />
            <FeatureCard
              icon="planner"
              title="Study planner"
              text="Turn a syllabus into a week-by-week plan, and change it by asking."
              className="lg:col-span-2"
            />
            <FeatureCard
              icon="cheatsheets"
              title="Cheat sheets"
              text="Short revision notes for exams, interviews or a first read."
              className="lg:col-span-2"
              delay={0.08}
            />
            <FeatureCard
              icon="progress"
              title="Progress"
              text="Your activity, quiz scores and reviewed cards on one dashboard."
              className="md:col-span-2 lg:col-span-2"
              delay={0.16}
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-16 bg-sidebar border-y border-neutral-800">
        <div className={`${container} py-20 lg:py-28`}>
          <Reveal>
            <h2 className={heading}>How Medhira works</h2>
          </Reveal>
          <ol className="relative grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12 mt-14">
            <li aria-hidden="true" className="hidden lg:block absolute top-7 left-0 right-[20%] h-px bg-gradient-to-r from-primary/60 to-neutral-700" />
            {STEPS.map(([icon, name, text], i) => (
              <Reveal as="li" key={name} delay={i * 0.1} className="icon-host relative">
                <span className="relative flex items-center justify-center w-14 h-14 rounded-2xl bg-neutral-900 border border-primary/30 text-primary">
                  <AnimatedIcon name={icon} size={24} />
                </span>
                <h3 className="text-xl font-bold text-ink mt-6">
                  {i + 1}. {name}
                </h3>
                <p className="text-neutral-400 mt-2 leading-relaxed">{text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* AI-powered learning */}
      <section className={`${container} py-20 lg:py-28 grid lg:grid-cols-2 gap-12 lg:gap-20 items-center`}>
        <Reveal>
          <h2 className={heading}>Stuck on a paragraph? Ask it.</h2>
          <p className="text-lg text-neutral-400 mt-6 leading-relaxed max-w-lg">
            The assistant sits next to your document and answers from what's in it. Select a passage to have it
            explained or summarised, or ask in your own words.
          </p>
          <ul className="mt-8 space-y-3.5 text-neutral-300">
            {["Answers based on your own document", "Follow-up questions keep their context", "Your conversation is saved with the document"].map((text) => (
              <li key={text} className="flex items-center gap-3">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/15 text-primary shrink-0">
                  <Check size={14} strokeWidth={3} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.12} className="relative">
          <div className="ambient -inset-20" aria-hidden="true" />
          <figure className="surface relative p-5 sm:p-7">
            <figcaption className="flex items-center gap-3 pb-5 mb-6 border-b border-neutral-800 font-semibold text-ink">
              <span className="icon-tile w-9 h-9">
                <AnimatedIcon name="sparkles" size={18} ambient />
              </span>
              Example conversation
            </figcaption>
            <div className="space-y-4">
              <Bubble mine>Explain this like I'm new to biology: "the inner membrane is folded into cristae"</Bubble>
              <Bubble>
                Think of a radiator. The more folds it has, the more surface there is to work with. The folds inside
                mitochondria do the same, so the cell can make more energy.
              </Bubble>
              <Bubble mine>So fewer folds means less ATP?</Bubble>
              <Bubble>Yes. Less surface leaves less room for the steps that produce it.</Bubble>
            </div>
          </figure>
        </Reveal>
      </section>

      {/* Document to learning */}
      <section className="bg-sidebar border-y border-neutral-800">
        <div className={`${container} py-20 lg:py-28`}>
          <Reveal className="max-w-2xl">
            <h2 className={heading}>One PDF in, a full study set out</h2>
          </Reveal>
          <div className="grid lg:grid-cols-[minmax(0,320px)_72px_minmax(0,1fr)] items-center gap-6 lg:gap-0 mt-14">
            <Reveal className="icon-host surface p-8 text-center">
              <span className="icon-tile w-20 h-20 rounded-3xl">
                <AnimatedIcon name="documents" size={38} ambient />
              </span>
              <p className="font-display text-xl font-bold text-ink mt-6">Your document</p>
              <p className="text-neutral-400 mt-1">PDF, up to 10 MB</p>
            </Reveal>
            <div aria-hidden="true" className="flex justify-center text-primary">
              <ArrowRight size={30} className="rotate-90 lg:rotate-0" />
            </div>
            <ul className="grid sm:grid-cols-2 gap-4">
              {OUTPUTS.map(([icon, name, text], i) => (
                <Reveal as="li" key={name} delay={i * 0.08} className="icon-host surface lift flex gap-4 p-5">
                  <span className="icon-tile">
                    <AnimatedIcon name={icon} />
                  </span>
                  <div>
                    <h3 className="font-bold text-ink">{name}</h3>
                    <p className="text-neutral-400 mt-1 text-[15px] leading-relaxed">{text}</p>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Why Medhira */}
      <section id="why-medhira" className={`${container} scroll-mt-16 py-20 lg:py-28 grid lg:grid-cols-[1fr_1.6fr] gap-12`}>
        <Reveal>
          <h2 className={`${heading} lg:sticky lg:top-28`}>Why Medhira</h2>
        </Reveal>
        <dl className="divide-y divide-neutral-800 border-y border-neutral-800">
          {REASONS.map(([name, text]) => (
            <Reveal key={name} className="grid sm:grid-cols-[1fr_1.4fr] gap-x-8 gap-y-2 py-7">
              <dt className="font-display text-lg font-bold text-ink">{name}</dt>
              <dd className="text-neutral-400 leading-relaxed">{text}</dd>
            </Reveal>
          ))}
        </dl>
      </section>

      {/* Call to action */}
      <section className={`${container} pb-20 lg:pb-28`}>
        <Reveal className="relative overflow-hidden rounded-3xl border border-primary/25 bg-gradient-to-br from-primary/20 via-neutral-900 to-neutral-900 px-7 py-14 sm:p-16">
          <div className="ambient w-[600px] h-[600px] -right-40 -top-60" aria-hidden="true" />
          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-9">
            <h2 className={`${heading} max-w-xl`}>Start with the PDF you need to learn next</h2>
            <div className="flex flex-col sm:flex-row gap-3.5">
              <Link to="/register" className={`${primaryLink} h-[52px] px-7 whitespace-nowrap`}>
                Get Started Free
                <ArrowRight size={18} />
              </Link>
              <WatchDemo className="h-[52px] px-6 whitespace-nowrap" />
            </div>
          </div>
        </Reveal>
      </section>
    </main>

    <footer className="border-t border-neutral-800">
      <div className={`${container} py-12 flex flex-col sm:flex-row sm:items-end justify-between gap-8`}>
        <div>
          <Logo />
          <p className="text-neutral-400 mt-4">Study less randomly. Learn more intentionally.</p>
          <p className="text-sm text-neutral-500 mt-2">© 2026 Medhira Inc. All rights reserved.</p>
        </div>
        <div className="flex flex-wrap gap-x-7 gap-y-3 font-medium text-neutral-400">
          {NAV.map(([href, text]) => (
            <a key={href} href={href} className="hover:text-ink transition-colors">
              {text}
            </a>
          ))}
          <Link to="/login" className="hover:text-ink transition-colors">Log In</Link>
        </div>
      </div>
    </footer>
  </div>
);

export default LandingPage;
