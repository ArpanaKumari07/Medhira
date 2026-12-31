// CSS variables, so charts follow the light and dark themes (values in index.css).
const token = (name, alpha) => `rgb(var(--${name})${alpha ? ` / ${alpha}` : ""})`;

export const chartTheme = {
  colors: {
    grid: token("neutral-500", 0.2),
    axisText: token("neutral-500"),
    tooltipText: token("ink"),
    primary: token("chart-1"),
    secondary: token("chart-2"),
    tertiary: token("chart-3"),
    muted: token("chart-rest"),
    hover: token("ink", 0.05),
  },
  tooltipStyle: {
    backgroundColor: token("neutral-900"),
    border: `1px solid ${token("neutral-700")}`,
    borderRadius: "10px",
    color: token("ink"),
    fontSize: "12px",
    padding: "8px 10px",
  },
};

export const scoreColor = (score) => {
  if (score <= 40) return token("poor");
  if (score <= 70) return token("fair");
  return token("good");
};
