import { useState } from "react";
import type { CockpitItem } from "@capston/types";
import { BoostStatus } from "@capston/types";
import { cn, formatBytes } from "../lib/utils";
import { ActionButtons } from "./action-buttons";

interface CockpitTableProps {
  items: CockpitItem[];
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
  onGenerate: (id: string) => void;
  onApply: (id: string) => void;
  onUnapply: (id: string) => void;
  onEditSuggestion: (id: string, value: string) => void;
  isImageTab?: boolean;
}

function StatusBadge({ status }: { status: BoostStatus }) {
  const styles: Record<BoostStatus, string> = {
    [BoostStatus.NotBoosted]: "bg-gray-100 text-gray-600",
    [BoostStatus.Boosted]: "bg-cream-100 text-cream-700",
    [BoostStatus.Applied]: "bg-sage/20 text-sage",
    [BoostStatus.Pending]: "bg-cblue-100 text-cblue-700",
  };
  const labels: Record<BoostStatus, string> = {
    [BoostStatus.NotBoosted]: "Not boosted",
    [BoostStatus.Boosted]: "Boosted",
    [BoostStatus.Applied]: "Applied",
    [BoostStatus.Pending]: "Pending",
  };

  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
        styles[status]
      )}
    >
      {labels[status]}
    </span>
  );
}

function InlineEditor({
  value,
  onSave,
}: {
  value: string;
  onSave: (v: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  if (!editing) {
    return (
      <div className="group flex items-center gap-1">
        <span className="font-medium text-cream-700">{value}</span>
        <button
          onClick={() => {
            setDraft(value);
            setEditing(true);
          }}
          className="text-gray-400 opacity-0 transition-opacity group-hover:opacity-100"
          title="Edit"
        >
          &#9998;
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <textarea
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        rows={2}
        className="w-full rounded border border-gray-300 px-2 py-1 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      />
      <div className="flex gap-1">
        <button
          onClick={() => {
            onSave(draft);
            setEditing(false);
          }}
          className="rounded bg-blue-100 px-2 py-0.5 text-xs text-blue-700 hover:bg-blue-200"
        >
          Save
        </button>
        <button
          onClick={() => setEditing(false)}
          className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600 hover:bg-gray-200"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

export function CockpitTable({
  items,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onGenerate,
  onApply,
  onUnapply,
  onEditSuggestion,
  isImageTab,
}: CockpitTableProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-capston-black/10 bg-white p-12 text-center text-gray-500">
        No items found
      </div>
    );
  }

  const allSelected = items.length > 0 && selectedIds.size === items.length;

  return (
    <div className="overflow-hidden rounded-xl border border-capston-black/10 bg-white shadow-sm">
      <table className="w-full">
        <thead>
          <tr className="border-b border-capston-black/10 bg-cream-50">
            <th className="w-10 px-4 py-3">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={onToggleSelectAll}
                className="h-4 w-4 rounded border-gray-300"
              />
            </th>
            {isImageTab && (
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Image
              </th>
            )}
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              Page
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              Original
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              Suggestion
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              Status
            </th>
            {isImageTab && (
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                Size
              </th>
            )}
            <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-capston-black/5">
          {items.map((item) => (
            <tr key={item.id} className="hover:bg-cream-50">
              <td className="px-4 py-3">
                <input
                  type="checkbox"
                  checked={selectedIds.has(item.id)}
                  onChange={() => onToggleSelect(item.id)}
                  className="h-4 w-4 rounded border-gray-300"
                />
              </td>
              {isImageTab && (
                <td className="px-4 py-3">
                  {item.imageUrl && (
                    <img
                      src={item.imageUrl}
                      alt=""
                      className="h-10 w-14 rounded object-cover"
                    />
                  )}
                </td>
              )}
              <td className="px-4 py-3 text-sm font-medium text-gray-900">
                {item.urlPage}
              </td>
              <td className="max-w-xs px-4 py-3 text-sm text-gray-400">
                <span className="line-clamp-2">
                  {item.originalValue || "(empty)"}
                </span>
              </td>
              <td className="max-w-xs px-4 py-3 text-sm">
                {item.suggestedValue ? (
                  <InlineEditor
                    key={item.id}
                    value={item.suggestedValue}
                    onSave={(v) => onEditSuggestion(item.id, v)}
                  />
                ) : (
                  <span className="text-gray-300">-</span>
                )}
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={item.status} />
              </td>
              {isImageTab && (
                <td className="px-4 py-3 text-right text-sm text-gray-500">
                  {item.originalSize && item.compressedSize ? (
                    <span>
                      {formatBytes(item.originalSize)} →{" "}
                      <span className="text-green-700">
                        {formatBytes(item.compressedSize)}
                      </span>
                    </span>
                  ) : item.originalSize ? (
                    formatBytes(item.originalSize)
                  ) : (
                    "-"
                  )}
                </td>
              )}
              <td className="px-4 py-3 text-right">
                <ActionButtons
                  status={item.status}
                  onGenerate={() => onGenerate(item.id)}
                  onApply={() => onApply(item.id)}
                  onUnapply={() => onUnapply(item.id)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
