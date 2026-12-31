/*
 * Icons drawn on Lucide's 24px grid, split into parts so each part can move.
 * The movements live in index.css and are chosen with data-m. An icon plays
 * when its nearest ".icon-host" parent is hovered or focused.
 */
const draw = { "data-m": "draw", pathLength: 1 };
const delay = (seconds) => ({ "--d": `${seconds}s` });

const ICONS = {
  dashboard: (
    <>
      <rect data-m="tile" x="3" y="3" width="7" height="9" rx="1" />
      <rect data-m="tile" style={delay(0.08)} x="14" y="3" width="7" height="5" rx="1" />
      <rect data-m="tile" style={delay(0.16)} x="14" y="12" width="7" height="9" rx="1" />
      <rect data-m="tile" style={delay(0.24)} x="3" y="16" width="7" height="5" rx="1" />
    </>
  ),
  documents: (
    <>
      <path d="M4 7v13a2 2 0 0 0 2 2h9" opacity="0.55" />
      <g data-m="page">
        <path d="M15 2H10a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7z" />
        <path d="M15 2v4a1 1 0 0 0 1 1h4M12 11h4M12 14.5h4" />
      </g>
    </>
  ),
  flashcards: (
    <>
      <path d="M7 3h11a3 3 0 0 1 3 3v9" opacity="0.55" />
      <g data-m="flip">
        <rect x="3" y="7" width="14" height="14" rx="2" />
        <path d="M7 12h6M7 16h3" />
      </g>
    </>
  ),
  quizzes: (
    <>
      <g data-m="pulse">
        <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
        <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" />
      </g>
      <circle data-m="spark" cx="8" cy="10" r="1" fill="currentColor" stroke="none" opacity="0" />
      <circle data-m="spark" style={delay(0.15)} cx="16" cy="10.5" r="1" fill="currentColor" stroke="none" opacity="0" />
      <circle data-m="spark" style={delay(0.3)} cx="8.5" cy="15.5" r="1" fill="currentColor" stroke="none" opacity="0" />
    </>
  ),
  cheatsheets: (
    <>
      <path d="M19 17V5a2 2 0 0 0-2-2H4" />
      <path d="M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3" />
      <path data-m="unfold" d="M10 8h5M10 12h5" />
    </>
  ),
  planner: (
    <>
      <path d="M8 2v4M16 2v4M3 10h18" />
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path {...draw} d="m9 16 2 2 4-4" />
    </>
  ),
  community: (
    <>
      <g data-m="meetL">
        <circle cx="8.5" cy="8" r="3.5" />
        <path d="M2 21v-1.5A4.5 4.5 0 0 1 6.5 15h4a4.5 4.5 0 0 1 4.5 4.5V21" />
      </g>
      <g data-m="meetR">
        <path d="M16 4.7a3.5 3.5 0 0 1 0 6.6M22 21v-1.5a4.5 4.5 0 0 0-3.5-4.38" />
      </g>
    </>
  ),
  profile: (
    <>
      <circle data-m="nod" cx="12" cy="8" r="4" />
      <path d="M5 21v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1" />
    </>
  ),
  bell: (
    <g data-m="ring">
      <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
      <path d="M10.268 21a2 2 0 0 0 3.464 0" />
    </g>
  ),
  upload: (
    <>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path data-m="up" d="M12 15V3M7 8l5-5 5 5" />
    </>
  ),
  score: (
    <>
      <circle cx="12" cy="12" r="9.5" opacity="0.55" />
      <circle data-m="pulse" cx="12" cy="12" r="5.5" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </>
  ),
  chat: (
    <>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      <path {...draw} d="M8 8.5h8" />
      <path {...draw} style={delay(0.15)} d="M8 12.5h5" />
    </>
  ),
  sparkles: (
    <>
      <path data-m="pulse" d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
      <path d="M20 3v4M22 5h-4" />
    </>
  ),
  progress: (
    <>
      <path d="M3 3v16a2 2 0 0 0 2 2h16" />
      <path {...draw} d="m7 15 4-4 3 3 6-7" />
    </>
  ),
  logout: (
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path data-m="out" d="M16 17l5-5-5-5M21 12H9" />
    </>
  ),
};

/**
 * @param {string} name     key of ICONS
 * @param {boolean} play    play once now, e.g. when a menu item becomes active
 * @param {boolean} ambient repeat slowly; keep this for one or two key icons per view
 */
const AnimatedIcon = ({ name, size = 20, strokeWidth = 1.8, play = false, ambient = false, className = "" }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    overflow="visible"
    aria-hidden="true"
    className={`ai shrink-0 ${className}`}
    data-play={play || undefined}
    data-ambient={ambient || undefined}
  >
    {ICONS[name]}
  </svg>
);

export default AnimatedIcon;
