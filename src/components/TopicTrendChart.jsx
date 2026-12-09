import { useId, useState } from "react";
import { FiFilter } from "react-icons/fi";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const DEFAULT_LABELS_BY_PERIOD = {
  weekly: ["Week1", "Week2", "Week3", "Week4", "Week5", "Week6"],
  monthly: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
  yearly: ["2024", "2025", "2026"],
};

const PERIOD_OPTIONS = [
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
];

const DEFAULT_SERIES = [
  {
    key: "students",
    label: "Students",
    color: "#F98B45",
    borderColor: "#F98B45",
  },
  {
    key: "teachers",
    label: "Teachers",
    color: "#7064E6",
    borderColor: "#9D94EF",
  },
  {
    key: "companies",
    label: "Organisation",
    color: "#00A8D6",
    borderColor: "#33C3E6",
  },
];

const CustomTooltip = ({ active, payload, label, seriesMeta }) => {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload || {};

  return (
    <div className="rounded-xl border border-slate-100 bg-white px-3.5 py-2.5 shadow-lg text-xs">
      <p className="font-bold text-slate-800 mb-1.5">{label}</p>
      <div className="space-y-1">
        {seriesMeta.map((item) => (
          <div
            key={item.key}
            className="flex items-center justify-between gap-4 text-slate-600"
          >
            <span className="flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              {item.label}
            </span>
            <span className="font-bold text-slate-900">
              {row[item.key] ?? 0}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Smooth multi-series spline area chart matching the Management Value template,
 * with Weekly/Monthly/Yearly view filter and interactive series pills.
 */
const TopicTrendChart = ({
  title = "Registrations Overview",
  subtitle,
  data = [],
  loading = false,
  error = null,
  period = "weekly",
  onPeriodChange,
  onRetry,
  series = DEFAULT_SERIES,
  defaultSelectedKey = "students",
}) => {
  const [selectedKey, setSelectedKey] = useState(defaultSelectedKey);
  const rawId = useId();
  const gradientId = `topicGrad-${rawId.replace(/:/g, "")}`;

  const fallbackLabels =
    DEFAULT_LABELS_BY_PERIOD[period] || DEFAULT_LABELS_BY_PERIOD.weekly;

  const chartData =
    Array.isArray(data) && data.length > 0
      ? data.map((item, idx) => ({
          ...item,
          label: item.label ?? item.week ?? fallbackLabels[idx] ?? `Item${idx + 1}`,
        }))
      : fallbackLabels.map((label) => {
          const emptyRow = { label };
          series.forEach((s) => {
            emptyRow[s.key] = 0;
          });
          return emptyRow;
        });

  const activeSeries =
    series.find((s) => s.key === selectedKey) || series[series.length - 1];
  const orderedSeries = [
    ...series.filter((s) => s.key !== activeSeries.key),
    activeSeries,
  ];

  const seriesSelectId = `${gradientId}-series`;
  const periodSelectId = `${gradientId}-period`;

  return (
    <div className="rounded-[22px] bg-white p-6 sm:p-7 border border-slate-100/80 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.08)]">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-800">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Category / Topic Dropdown */}
          <div className="flex items-center gap-2">
            <label
              htmlFor={seriesSelectId}
              className="text-xs text-slate-500 font-medium flex items-center gap-1 whitespace-nowrap"
            >
              <FiFilter className="text-xs" style={{ color: activeSeries.color }} />
              <span>Type:</span>
            </label>
            <select
              id={seriesSelectId}
              value={activeSeries.key}
              onChange={(e) => setSelectedKey(e.target.value)}
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 focus:outline-none transition duration-150 cursor-pointer min-w-[135px]"
            >
              {series.map((tab) => (
                <option key={tab.key} value={tab.key}>
                  {tab.label}
                </option>
              ))}
            </select>
          </div>

          {/* Period Dropdown (Weekly / Monthly / Yearly) */}
          {onPeriodChange && (
            <div className="flex items-center gap-2">
              <label
                htmlFor={periodSelectId}
                className="text-xs text-slate-500 font-medium whitespace-nowrap"
              >
                View:
              </label>
              <select
                id={periodSelectId}
                value={period}
                onChange={(e) => onPeriodChange(e.target.value)}
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 focus:outline-none transition duration-150 cursor-pointer min-w-[125px]"
              >
                {PERIOD_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {error && !loading && (
        <div className="mb-3 flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-800">
          <span>{error}</span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="font-semibold underline hover:text-amber-950 ml-3"
            >
              Retry
            </button>
          )}
        </div>
      )}

      {loading ? (
        <div className="flex h-[250px] items-center justify-center">
          <div className="h-36 w-full rounded-2xl bg-slate-100/70 animate-pulse" />
        </div>
      ) : (
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 12, left: -8, bottom: 0 }}
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor={activeSeries.color}
                    stopOpacity={0.28}
                  />
                  <stop
                    offset="95%"
                    stopColor={activeSeries.color}
                    stopOpacity={0.02}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="4 4"
                stroke="#E2E8F0"
                strokeOpacity={0.75}
              />

              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748B", fontSize: 12 }}
                dy={8}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748B", fontSize: 12 }}
                allowDecimals={false}
                width={36}
              />

              <Tooltip content={<CustomTooltip seriesMeta={series} />} />

              {orderedSeries.map((item) => {
                const isSelected = item.key === activeSeries.key;
                return (
                  <Area
                    key={item.key}
                    type="monotone"
                    dataKey={item.key}
                    name={item.label}
                    stroke={item.color}
                    strokeWidth={isSelected ? 2.5 : 1.5}
                    strokeOpacity={isSelected ? 1 : 0.32}
                    fill={isSelected ? `url(#${gradientId})` : "transparent"}
                    fillOpacity={isSelected ? 1 : 0}
                    dot={
                      isSelected
                        ? {
                            r: 4.5,
                            fill: item.color,
                            stroke: "#FFFFFF",
                            strokeWidth: 2,
                          }
                        : false
                    }
                    activeDot={
                      isSelected
                        ? {
                            r: 6,
                            fill: item.color,
                            stroke: "#FFFFFF",
                            strokeWidth: 2.5,
                          }
                        : false
                    }
                    isAnimationActive={false}
                  />
                );
              })}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default TopicTrendChart;
