import { useState, useEffect, useRef } from "react";
import { Download } from "lucide-react";
import type { GscDataPoint } from "@capston/types";

interface ExportMenuProps {
  data: GscDataPoint[];
}

function downloadBlob(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function ExportMenu({ data }: ExportMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const exportCsv = () => {
    const headers = "date,clicks,impressions,ctr,position";
    const rows = data.map((d) => `${d.date},${d.clicks},${d.impressions},${d.ctr},${d.position}`);
    downloadBlob([headers, ...rows].join("\n"), "gsc-data.csv", "text/csv");
    setOpen(false);
  };

  const exportJson = () => {
    downloadBlob(JSON.stringify(data, null, 2), "gsc-data.json", "application/json");
    setOpen(false);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-lg border border-capston-black/20 bg-white px-3 py-1.5 text-sm font-medium text-capston-black hover:bg-cream-50"
      >
        <Download size={14} />
        Export
      </button>
      {open && (
        <div className="absolute right-0 top-full z-10 mt-1 w-32 rounded-lg border border-capston-black/10 bg-white py-1 shadow-capston-3d-sm">
          <button
            onClick={exportCsv}
            className="w-full px-4 py-2 text-left text-sm hover:bg-cream-50"
          >
            CSV
          </button>
          <button
            onClick={exportJson}
            className="w-full px-4 py-2 text-left text-sm hover:bg-cream-50"
          >
            JSON
          </button>
        </div>
      )}
    </div>
  );
}
