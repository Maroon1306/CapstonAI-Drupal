interface TokenUsageProps {
  label: string;
  used: number;
  total: number;
}

export function TokenUsage({ label, used, total }: TokenUsageProps) {
  const percentage = total > 0 ? Math.round((used / total) * 100) : 0;

  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="font-medium text-gray-700">{label}</span>
        <span className="text-gray-500">
          {used} / {total}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-cream-100">
        <div
          className="h-full rounded-full bg-cream-400 transition-all"
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
    </div>
  );
}
