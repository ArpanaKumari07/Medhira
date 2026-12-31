import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import AnimatedIcon from "../common/AnimatedIcon";
import ChartTooltip from "./ChartTooltip";
import { chartTheme, scoreColor } from "./chartTheme";

const LEGEND = [
  [85, "Above 70%"],
  [60, "41 to 70%"],
  [20, "40% or less"],
];

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

const QuizTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const { attempt, score, completedAt } = payload[0].payload;
  return (
    <ChartTooltip
      title={attempt || "Quiz"}
      rows={[{ label: completedAt ? formatDate(completedAt) : "Score", value: `${score}%`, color: scoreColor(score) }]}
    />
  );
};

const QuizPerformanceChart = ({ data }) => {
  if (!data?.length) {
    return (
      <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center">
        <span className="icon-tile w-14 h-14 rounded-2xl mb-4">
          <AnimatedIcon name="quizzes" size={26} ambient />
        </span>
        <p className="font-semibold text-ink">No finished quizzes yet</p>
        <p className="text-sm text-neutral-400 mt-1 max-w-[230px]">Your scores will show up here after your first one.</p>
      </div>
    );
  }

  const attempts = data.map((entry, index) => ({ ...entry, number: index + 1 }));

  return (
    <div className="h-full flex flex-col">
      <div className="h-60 sm:h-64">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height: 200 }}>
          <BarChart data={attempts} margin={{ top: 8, right: 0, left: -16, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={chartTheme.colors.grid} />
            <XAxis dataKey="number" tick={false} axisLine={false} tickLine={false} height={8} />
            <YAxis
              domain={[0, 100]}
              ticks={[0, 50, 100]}
              tickFormatter={(value) => `${value}%`}
              tick={{ fill: chartTheme.colors.axisText, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip cursor={{ fill: chartTheme.colors.hover }} content={<QuizTooltip />} />
            <Bar dataKey="score" radius={[4, 4, 0, 0]} maxBarSize={26} animationDuration={900}>
              {attempts.map((entry) => (
                <Cell key={entry.number} fill={scoreColor(entry.score)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 mt-4 text-xs text-neutral-400">
        {LEGEND.map(([score, label]) => (
          <li key={label} className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ background: scoreColor(score) }} />
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default QuizPerformanceChart;
