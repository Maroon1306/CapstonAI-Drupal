import type { GscDataPoint } from "@capston/types";
import { GscMetric } from "@capston/types";

const METRIC_CONFIG: Record<GscMetric, { label: string; color: string; format: (v: number) => string }> = {
  [GscMetric.Clicks]: { label: "Clicks", color: "#34a853", format: (v) => String(v) },
  [GscMetric.Impressions]: { label: "Impressions", color: "#4285f4", format: (v) => String(v) },
  [GscMetric.Ctr]: { label: "CTR", color: "#ea4335", format: (v) => `${v}%` },
  [GscMetric.Position]: { label: "Position", color: "#fbbc05", format: (v) => v.toFixed(1) },
  [GscMetric.Combined]: { label: "Combined", color: "#151515", format: (v) => String(v) },
};

interface GscChartProps {
  data: GscDataPoint[];
  metric: GscMetric;
}

function getMetricValue(point: GscDataPoint, metric: GscMetric): number {
  switch (metric) {
    case GscMetric.Clicks:
      return point.clicks;
    case GscMetric.Impressions:
      return point.impressions;
    case GscMetric.Ctr:
      return point.ctr;
    case GscMetric.Position:
      return point.position;
    case GscMetric.Combined:
      return Math.round(point.clicks * point.ctr);
  }
}

export function GscChart({ data, metric }: GscChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-capston-black/10 bg-white text-capston-black/40">
        No data available
      </div>
    );
  }

  const config = METRIC_CONFIG[metric];
  const values = data.map((d) => getMetricValue(d, metric));
  const maxValue = Math.max(...values, 1);

  const chartWidth = 700;
  const chartHeight = 250;
  const barGap = 4;
  const barWidth = Math.max(
    4,
    (chartWidth - barGap * (data.length - 1)) / data.length
  );
  const labelInterval = Math.max(1, Math.floor(data.length / 8));

  return (
    <div className="rounded-xl border border-capston-black/10 bg-white p-6 shadow-capston-3d-xs">
      <div className="mb-4 flex items-center justify-between">
        <h4 className="font-recoleta text-lg font-semibold text-capston-black">
          {config.label}
        </h4>
        <div className="flex items-center gap-2">
          <div
            className="h-3 w-3 rounded-sm"
            style={{ backgroundColor: config.color }}
          />
          <span className="text-xs text-capston-black/50">{config.label}</span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${chartWidth} ${chartHeight + 30}`}
        className="w-full"
        preserveAspectRatio="xMidYMid meet"
      >
        {values.map((value, i) => {
          const barHeight = (value / maxValue) * chartHeight;
          const x = i * (barWidth + barGap);
          const y = chartHeight - barHeight;

          return (
            <g key={data[i].date}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={2}
                fill={config.color}
                opacity={0.85}
              >
                <title>
                  {data[i].date}: {config.format(value)}
                </title>
              </rect>
              {i % labelInterval === 0 && (
                <text
                  x={x + barWidth / 2}
                  y={chartHeight + 16}
                  textAnchor="middle"
                  fontSize="9"
                  fill="#15151560"
                >
                  {data[i].date.slice(5)}
                </text>
              )}
            </g>
          );
        })}

        <line
          x1={0}
          y1={chartHeight}
          x2={chartWidth}
          y2={chartHeight}
          stroke="#15151520"
          strokeWidth={1}
        />
      </svg>
    </div>
  );
}
