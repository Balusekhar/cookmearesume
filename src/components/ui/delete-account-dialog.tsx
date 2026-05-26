"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

type DeleteAccountDialogProps = {
  open: boolean;
  email: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function DeleteAccountDialog({
  open,
  email,
  loading = false,
  onConfirm,
  onCancel,
}: DeleteAccountDialogProps) {
  const [value, setValue] = useState("");

  useEffect(() => {
    if (!open) setValue("");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, loading, onCancel]);

  if (!open) return null;

  const matches = value.trim().toLowerCase() === email.toLowerCase();

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={() => {
        if (!loading) onCancel();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 p-6 backdrop-blur-sm animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl animate-in zoom-in-95 fade-in duration-200"
      >
        <div className="px-6 pt-6">
          <h3 className="text-base font-semibold text-foreground">
            Delete your account?
          </h3>
          <p className="mt-2 text-sm text-muted">
            This permanently deletes your resumes, cover letters, and interview
            history. This cannot be undone.
          </p>
          <label className="mt-4 block text-xs font-medium text-foreground">
            Type{" "}
            <span className="font-semibold text-ink">{email}</span> to confirm
          </label>
          <input
            type="email"
            autoComplete="off"
            value={value}
            disabled={loading}
            onChange={(e) => setValue(e.target.value)}
            placeholder={email}
            className="mt-1 block w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-50"
          />
        </div>
        <div className="flex items-center justify-end gap-2 px-6 py-5">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="rounded-md px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface disabled:opacity-50"
          >
            Keep account
          </button>
          <button
            type="button"
            disabled={loading || !matches}
            onClick={onConfirm}
            className="inline-flex items-center gap-2 rounded-md bg-accent-red px-3 py-2 text-sm font-medium text-white shadow transition-colors hover:bg-accent-red/90 disabled:opacity-60"
          >
            {loading && <Loader2 size={14} className="animate-spin" />}
            Delete account
          </button>
        </div>
      </div>
    </div>
  );
}
