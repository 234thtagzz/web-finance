"use client";

import { LoaderCircle, TriangleAlert } from "lucide-react";
import { FormAlert } from "@/components/ui/form-alert";
import { NeoDialog } from "@/components/ui/neo-dialog";

interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "danger" | "primary";
  isPending: boolean;
  error?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  cancelLabel = "Batal",
  tone = "danger",
  isPending,
  error,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <NeoDialog title={title} onClose={isPending ? () => undefined : onCancel}>
      <div className="flex flex-col gap-5">
        <div className="flex items-start gap-3 rounded-[6px] border-[3px] border-ink bg-background p-4">
          <span
            className={`neo-border-2 flex size-10 shrink-0 items-center justify-center rounded-[6px] ${
              tone === "danger" ? "bg-danger-soft text-danger" : "bg-primary text-ink"
            }`}
          >
            <TriangleAlert aria-hidden="true" className="size-5" strokeWidth={2.5} />
          </span>
          <p className="text-sm font-medium leading-relaxed text-ink">{message}</p>
        </div>

        <FormAlert message={error ?? null} />

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={isPending}
            className="neo-btn neo-btn-surface"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            aria-busy={isPending}
            className={`neo-btn border-ink ${
              tone === "danger" ? "bg-danger text-white" : "bg-primary"
            }`}
          >
            {isPending ? (
              <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
            ) : null}
            <span>{isPending ? "Memproses..." : confirmLabel}</span>
          </button>
        </div>
      </div>
    </NeoDialog>
  );
}
