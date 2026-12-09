import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

const RADIAN = Math.PI / 180;

const DEFAULT_COLORS = {
  Active: "#F98B45",
  Inactive: "#00A8D6",
};

const renderCustomLabel = ({
  cx,
  cy,
  midAngle,
  outerRadius,
  percent,
  name,
  value,
}) => {
  if (!value) return null;

  const sin = Math.sin(-midAngle * RADIAN);
  const cos = Math.cos(-midAngle * RADIAN);

  const sx = cx + outerRadius * cos;
  const sy = cy + outerRadius * sin;
  const mx = cx + (outerRadius + 16) * cos;
  const my = cy + (outerRadius + 16) * sin;
  const isRight = cos >= 0;
  const ex = mx + (isRight ? 44 : -44);
  const ey = my;

  const textAnchor = isRight ? "end" : "start";
  const pctText = `${Math.round(percent * 100)}%`;
  const isLowerHalf = sin > 0.25;

  return (
    <g>
      <polyline
        points={`${sx},${sy} ${mx},${my} ${ex},${ey}`}
        fill="none"
        stroke="#B0B7C3"
        strokeWidth={1.25}
        strokeDasharray="3 3"
      />
      <circle cx={ex} cy={ey} r={2.5} fill="#9CA3AF" />
      <text
        x={ex}
        y={isLowerHalf ? ey + 20 : ey - 20}
        textAnchor={textAnchor}
        fill="#1E293B"
        fontSize={16}
        fontWeight={700}
      >
        {pctText}
      </text>
      <text
        x={ex}
        y={isLowerHalf ? ey + 36 : ey - 5}
        textAnchor={textAnchor}
        fill="#64748B"
        fontSize={12}
        fontWeight={500}
      >
        {name}
      </text>
    </g>
  );
};

const CustomTooltip = ({ active, payload, entityLabel }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0]?.payload;
  if (!item || item.isEmpty) return null;

  return (
    <div className="rounded-xl border border-slate-100 bg-white px-3.5 py-2 shadow-lg text-xs">
      <div className="flex items-center gap-2 font-semibold text-slate-800">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: item.color }}
        />
        <span>
          {item.name} {entityLabel}
        </span>
      </div>
      <div className="mt-1 text-slate-600">
        Count: <span className="font-bold text-slate-900">{item.value}</span> (
        {item.percentage}%)
      </div>
    </div>
  );
};

/**
 * Reusable donut chart showing two-category distribution (e.g. Active vs Inactive, Approved vs Pending).
 */
const StatusDonutChart = ({
  title,
  subtitle,
  entityLabel = "Items",
  emptyLabel = "No data",
  primaryLabel = "Active",
  secondaryLabel = "Inactive",
  primaryCount,
  secondaryCount,
  activeCount = 0,
  inactiveCount = 0,
  loading = false,
  primaryColor,
  secondaryColor,
  activeColor = DEFAULT_COLORS.Active,
  inactiveColor = DEFAULT_COLORS.Inactive,
}) => {
  const firstCount = primaryCount ?? activeCount;
  const secondCount = secondaryCount ?? inactiveCount;
  const firstColor = primaryColor ?? activeColor;
  const secondColor = secondaryColor ?? inactiveColor;

  const total = firstCount + secondCount;
  const firstPct = total > 0 ? Math.round((firstCount / total) * 100) : 0;
  const secondPct = total > 0 ? Math.max(0, 100 - firstPct) : 0;

  const hasData = total > 0;
  const chartData = hasData
    ? [
        {
          name: primaryLabel,
          value: firstCount,
          percentage: firstPct,
          color: firstColor,
        },
        {
          name: secondaryLabel,
          value: secondCount,
          percentage: secondPct,
          color: secondColor,
        },
      ]
    : [
        {
          name: "No Data",
          value: 1,
          percentage: 0,
          color: "#E5E7EB",
          isEmpty: true,
        },
      ];

  return (
    <div className="rounded-[22px] bg-white p-6 sm:p-7 border border-slate-100/80 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.08)] flex flex-col justify-between">
      <div className="flex items-center justify-between mb-1">
        <div>
          <h3 className="text-base font-bold text-slate-800">{title}</h3>
          {subtitle && (
            <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
          )}
        </div>
        {!loading && (
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            {total} Total
          </span>
        )}
      </div>

      {loading ? (
        <div className="flex h-[280px] items-center justify-center">
          <div
            className="h-36 w-36 rounded-full border-[18px] border-slate-100 animate-spin"
            style={{ borderTopColor: firstColor }}
          />
        </div>
      ) : (
        <div className="relative h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="52%"
                innerRadius={45}
                outerRadius={66}
                startAngle={90}
                endAngle={-270}
                stroke="none"
                labelLine={false}
                label={hasData ? renderCustomLabel : false}
                isAnimationActive={false}
              >
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              {hasData && (
                <Tooltip content={<CustomTooltip entityLabel={entityLabel} />} />
              )}
            </PieChart>
          </ResponsiveContainer>

          {!hasData && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-medium text-slate-400">
                {emptyLabel}
              </span>
            </div>
          )}
        </div>
      )}

      <div className="mt-2 flex flex-wrap items-center justify-center gap-6 text-sm">
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: firstColor }}
          />
          <span className="text-slate-500 font-medium">{primaryLabel}</span>
          <span className="font-bold text-slate-900">{firstPct}%</span>
          <span className="text-xs text-slate-400">({firstCount})</span>
        </div>

        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: secondColor }}
          />
          <span className="text-slate-500 font-medium">{secondaryLabel}</span>
          <span className="font-bold text-slate-900">{secondPct}%</span>
          <span className="text-xs text-slate-400">({secondCount})</span>
        </div>
      </div>
    </div>
  );
};

export default StatusDonutChart;
