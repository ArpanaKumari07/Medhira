import { useEffect, useRef, useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import progressService from "../../services/progressService";
import AnalyticsCard from "./AnalyticsCard";
import ChartTooltip from "./ChartTooltip";
import { chartTheme } from "./chartTheme";

const RANGES = [
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "90d", label: "3 months" },
];

const SERIES = [
  { key: "uploads", label: "Uploads", color: chartTheme.colors.primary },
  { key: "flashcards", label: "Flashcards", color: chartTheme.colors.secondary },
  { key: "quizzes", label: "Quizzes", color: chartTheme.colors.tertiary },
];

const ActivityTooltip = ({ active, payload, label }) =>
  active && payload?.length ? (
    <ChartTooltip
      title={label}
      rows={SERIES.map(({ key, ...rest }) => ({ ...rest, value: payload[0].payload[key] }))}
    />
  ) : null;

const ActivityChart = ({ data }) => {
  const [range, setRange] = useState("30d");
  const [rangeData, setRangeData] = useState(null);
  const requested = useRef("30d");

  useEffect(() => () => { requested.current = null; }, []);

  const changeRange = async (next) => {
    requested.current = next;
    setRange(next);
    try {
      const response = await progressService.getDashboardData(next);
      // Ignore an answer that arrives after another range was picked.
      if (requested.current === next && response?.data?.studyActivity) setRangeData(response.data.studyActivity);
    } catch (error) {
      console.error("Failed to fetch updated chart data", error);
    }
  };

  const chartData = rangeData || data || [];
  const isEmpty = chartData.every((day) => SERIES.every(({ key }) => !day[key]));

  return (
    <AnalyticsCard
      title="Study activity"
      subtitle="What you added each day"
      action={
        <div role="group" aria-label="Time range" className="flex rounded-xl bg-neutral-800 p-1 text-sm font-medium">
          {RANGES.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={range === value}
              onClick={() => changeRange(value)}
              className={`px-3 h-8 rounded-lg transition-colors ${
                range === value ? "bg-primary text-on-primary" : "text-neutral-400 hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      }
    >
      <ul className="flex flex-wrap gap-x-5 gap-y-1 mb-4 text-sm text-neutral-400">
        {SERIES.map(({ key, label, color }) => (
          <li key={key} className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
            {label}
          </li>
        ))}
      </ul>
      <div className="relative h-64 sm:h-72">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height: 200 }}>
          <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <defs>
              {SERIES.map(({ key, color }) => (
                <linearGradient key={key} id={`activity-${key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.28} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid vertical={false} stroke={chartTheme.colors.grid} />
            <XAxis
              dataKey="date"
              tick={{ fill: chartTheme.colors.axisText, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickMargin={10}
              minTickGap={32}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: chartTheme.colors.axisText, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<ActivityTooltip />} cursor={{ stroke: chartTheme.colors.axisText, strokeDasharray: "4 4" }} />
            {SERIES.map(({ key, label, color }) => (
              <Area
                key={key}
                type="monotone"
                dataKey={key}
                name={label}
                stroke={color}
                strokeWidth={2}
                fill={`url(#activity-${key})`}
                activeDot={{ r: 5, stroke: "rgb(var(--neutral-900))", strokeWidth: 2 }}
                animationDuration={900}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
        {isEmpty && (
          <p className="absolute inset-0 flex items-center justify-center text-center text-sm text-neutral-400 pb-8">
            Nothing added in this period yet.
          </p>
        )}
      </div>
    </AnalyticsCard>
  );
};

export default ActivityChart;
