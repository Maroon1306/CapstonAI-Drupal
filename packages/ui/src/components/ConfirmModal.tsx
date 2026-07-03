import React from "react";

interface ConfirmModalProps {
  open: boolean;
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onCancel} />
      <div className="relative w-full max-w-lg mx-4">
        <div style={{ background: "#151515" }} className="rounded-2xl p-5 text-white shadow-xl border border-black/20">
          {title && <h3 className="text-lg font-bold mb-2">{title}</h3>}
          <p className="text-sm text-white/80 mb-4">{message}</p>
          <div className="flex justify-end gap-3">
            <button
              onClick={onCancel}
              className="rounded-lg px-4 py-2 font-semibold text-sm"
              style={{ background: "transparent", color: "#FDE8A6", border: "1px solid #FDE8A6" }}
            >
              {cancelLabel}
            </button>
            <button
              onClick={onConfirm}
              className="rounded-lg px-4 py-2 font-semibold text-sm"
              style={{ background: "#FDE8A6", color: "#151515", border: "1px solid #FDE8A6" }}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}