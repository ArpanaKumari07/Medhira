import { Suspense, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./Sidebar";
import Spinner from "../common/Spinner";

const COLLAPSED_KEY = "sidebar-collapsed";

const readCollapsed = () => {
  try {
    return localStorage.getItem(COLLAPSED_KEY) === "true";
  } catch {
    return false;
  }
};

const AppLayout = ({ children }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const { pathname } = useLocation();
  const mainRef = useRef(null);

  // Start each page at the top: <main> scrolls, not the window.
  useEffect(() => {
    mainRef.current?.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const closeOnEscape = (e) => e.key === "Escape" && setIsMenuOpen(false);
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [isMenuOpen]);

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      localStorage.setItem(COLLAPSED_KEY, String(next));
    } catch {
      // Storage is blocked: the choice still applies until the page reloads.
    }
  };

  return (
    <div className="flex h-dvh bg-neutral-950 text-neutral-300">
      <Sidebar
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        collapsed={collapsed}
        onToggleCollapsed={toggleCollapsed}
      />
      <div className="relative flex-1 min-w-0 flex flex-col overflow-hidden">
        <div className="ambient w-[720px] h-[480px] -top-64 right-0" aria-hidden="true" />
        <Header onOpenMenu={() => setIsMenuOpen(true)} />
        <main ref={mainRef} className="relative flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-6 lg:p-8">
          <Suspense fallback={<Spinner />}>
            <div key={pathname} className="page-enter">
              {children}
            </div>
          </Suspense>
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
