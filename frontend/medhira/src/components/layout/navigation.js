/* The app's sections, in menu order. The icon is a name from AnimatedIcon. */
export const NAV_LINKS = [
  { to: "/dashboard", icon: "dashboard", text: "Dashboard" },
  { to: "/documents", icon: "documents", text: "Documents" },
  { to: "/flashcards", icon: "flashcards", text: "Flashcards" },
  { to: "/quizzes", icon: "quizzes", text: "Quizzes" },
  { to: "/cheatsheets", icon: "cheatsheets", text: "Cheat Sheets" },
  { to: "/study-planner", icon: "planner", text: "Study Planner" },
  { to: "/community", icon: "community", text: "Community" },
  { to: "/profile", icon: "profile", text: "Profile" },
];

/** The section a path belongs to, e.g. /quizzes/123 is part of Quizzes. */
export const findSection = (pathname) =>
  NAV_LINKS.find(({ to }) => pathname === to || pathname.startsWith(`${to}/`));
