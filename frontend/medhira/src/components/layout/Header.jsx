import { useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import NotificationDropdown from "../common/NotificationDropdown";
import ThemeToggle from "../common/ThemeToggle";
import UserDropdown from "../common/UserDropdown";
import { findSection } from "./navigation";

const Header = ({ onOpenMenu }) => {
  const { user, logout } = useAuth();
  const section = findSection(useLocation().pathname);

  return (
    <header className="relative z-40 w-full h-16 shrink-0 bg-neutral-950/80 backdrop-blur-xl border-b border-neutral-800">
      <div className="flex items-center justify-between gap-3 h-full px-3 sm:px-4 md:px-6">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onOpenMenu}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-neutral-400 hover:text-ink hover:bg-neutral-800 rounded-xl transition-colors"
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>
          <p className="font-medium text-neutral-400 truncate">{section?.text}</p>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <NotificationDropdown />
          <UserDropdown user={user} onLogout={logout} />
        </div>
      </div>
    </header>
  );
};

export default Header;
