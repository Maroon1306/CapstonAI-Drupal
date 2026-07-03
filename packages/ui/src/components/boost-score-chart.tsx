import type { BoostScore } from "@capston/types";
import { cn } from "../lib/utils";

interface BoostScoreChartProps {
  boostScore: BoostScore;
  className?: string;
}

const STROKE_COLOR = "#FBCC4D";
const TRACK_COLOR = "#FEF3D1";

export function BoostScoreChart({ boostScore, className }: BoostScoreChartProps) {
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (boostScore.overall / 100) * circumference;

  const categories = [
    { label: "Titles", value: boostScore.titles },
    { label: "Descriptions", value: boostScore.descriptions },
    { label: "Keywords", value: boostScore.keywords },
    { label: "Alt Images", value: boostScore.altImages },
    { label: "WebP", value: boostScore.webpConversions },
  ];

  return (
    <div
      className={cn(
        "rounded-xl border border-capston-black/10 bg-white p-6 shadow-capston-3d-xs",
        className
      )}
    >
      <h3 className="mb-6 font-recoleta text-lg font-semibold text-capston-black">
        Boost Score
      </h3>

      <div className="flex items-center gap-8">
        <div className="relative flex-shrink-0">
          <svg width="180" height="180" viewBox="0 0 180 180">
            <circle
              cx="90"
              cy="90"
              r={radius}
              fill="none"
              stroke={TRACK_COLOR}
              strokeWidth="14"
            />
            <circle
              cx="90"
              cy="90"
              r={radius}
              fill="none"
              stroke={STROKE_COLOR}
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              transform="rotate(-90 90 90)"
              className="transition-all duration-700"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-bold text-cream-700">
              {boostScore.overall}%
            </span>
          </div>
        </div>

        <div className="flex-1 space-y-3">
          {categories.map((cat) => (
            <div key={cat.label}>
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="text-capston-black/60">{cat.label}</span>
                <span className="font-medium text-capston-black">{cat.value}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-cream-100">
                <div
                  className="h-full rounded-full bg-cream-400 transition-all duration-500"
                  style={{ width: `${cat.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
