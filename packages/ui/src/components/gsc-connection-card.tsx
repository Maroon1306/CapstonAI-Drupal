import { cn } from "../lib/utils";

interface GscConnectionCardProps {
  connected: boolean;
  loading: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
}

export function GscConnectionCard({
  connected,
  loading,
  onConnect,
  onDisconnect,
}: GscConnectionCardProps) {
  return (
    <div className="rounded-xl border border-capston-black/10 bg-white p-6 shadow-capston-3d-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "h-3 w-3 rounded-full",
              connected ? "bg-[#34a853]" : "bg-cpink-400"
            )}
          />
          <div>
            <p className="font-semibold text-capston-black">
              Google Search Console
            </p>
            <p className="text-sm text-capston-black/50">
              {connected
                ? "Connected — receiving data"
                : "Connect to view your SEO metrics"}
            </p>
          </div>
        </div>
        <button
          onClick={connected ? onDisconnect : onConnect}
          disabled={loading}
          className={cn(
            "rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50",
            connected
              ? "bg-cpink-100 text-cpink-600 hover:bg-cpink-200"
              : "bg-cream-200 text-capston-black hover:bg-cream-300"
          )}
        >
          {loading ? "..." : connected ? "Disconnect" : "Connect to GSC"}
        </button>
      </div>
    </div>
  );
}
