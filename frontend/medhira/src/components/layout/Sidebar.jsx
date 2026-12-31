import { NavLink, useNavigate } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import AnimatedIcon from "../common/AnimatedIcon";
import Logo, { LogoMark } from "../common/Logo";
import { NAV_LINKS } from "./navigation";

const itemBase =
  "icon-host relative flex items-center gap-3 w-full h-11 px-3.5 text-[15px] font-medium rounded-xl transition-colors duration-200";

const Sidebar = ({ isOpen, onClose, collapsed, onToggleCollapsed }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Labels are only hidden on desktop: the mobile drawer is always full width.
  const label = collapsed ? "md:sr-only" : "";
  const CollapseIcon = collapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`fixed md:relative inset-y-0 left-0 w-72 ${
          collapsed ? "md:w-[76px]" : "md:w-64"
        } shrink-0 bg-sidebar border-r border-neutral-800 flex flex-col z-50 transition-all duration-300 ease-out ${
          isOpen ? "translate-x-0" : "-translate-x-full invisible md:visible md:translate-x-0"
        }`}
      >
        <div className="flex items-center justify-between h-16 px-5">
          <Logo className={collapsed ? "md:hidden" : ""} />
          {collapsed && <LogoMark className="hidden md:block w-9 h-9" />}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="md:hidden w-10 h-10 -mr-2 inline-flex items-center justify-center rounded-xl text-neutral-400 hover:text-ink hover:bg-neutral-800"
          >
            <X size={20} />
          </button>
        </div>

        <nav aria-label="Main" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto overflow-x-hidden">
          {NAV_LINKS.map(({ to, icon, text }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              title={collapsed ? text : undefined}
              className={({ isActive }) =>
                `${itemBase} ${isActive ? "text-primary" : "text-neutral-400 hover:text-ink hover:bg-neutral-800/70"}`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <Motion.span
                      layoutId="active-nav"
                      transition={{ type: "spring", stiffness: 420, damping: 36 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary/[0.18] to-primary/[0.06] border border-primary/20"
                    >
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-[3px] rounded-full bg-primary shadow-glow" />
                    </Motion.span>
                  )}
                  <AnimatedIcon name={icon} play={isActive} strokeWidth={isActive ? 2.1 : 1.8} className="relative" />
                  <span className={`relative whitespace-nowrap ${label}`}>{text}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-neutral-800 space-y-1">
          <button
            type="button"
            onClick={onToggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : undefined}
            className={`${itemBase} hidden md:flex text-neutral-400 hover:text-ink hover:bg-neutral-800/70`}
          >
            <CollapseIcon size={20} strokeWidth={1.8} className="shrink-0" />
            <span className={`whitespace-nowrap ${label}`}>Collapse</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            title={collapsed ? "Logout" : undefined}
            className={`${itemBase} text-neutral-400 hover:bg-red-500/10 hover:text-red-400`}
          >
            <AnimatedIcon name="logout" />
            <span className={label}>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
