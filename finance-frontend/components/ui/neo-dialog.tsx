"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";

interface NeoDialogProps {
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  size?: "md" | "lg";
}

export function NeoDialog({
  title,
  description,
  onClose,
  children,
  size = "md",
}: NeoDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    const handleCancel = (event: Event) => {
      event.preventDefault();
      onClose();
    };

    dialog.addEventListener("cancel", handleCancel);
    return () => dialog.removeEventListener("cancel", handleCancel);
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className={`m-auto w-[min(92vw,40rem)] max-w-none overflow-hidden rounded-[8px] border-[3px] border-ink bg-surface p-0 text-foreground shadow-[8px_8px_0_0_#171717] backdrop:bg-ink/60 ${
        size === "lg" ? "sm:w-[min(92vw,46rem)]" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-4 border-b-[3px] border-ink bg-primary px-5 py-4 sm:px-6">
        <div className="flex flex-col gap-1">
          <h2 id={titleId} className="font-display text-xl font-bold tracking-tight sm:text-2xl">
            {title}
          </h2>
          {description ? (
            <p id={descriptionId} className="text-sm font-medium leading-relaxed text-ink/80">
              {description}
            </p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup dialog"
          className="neo-border-2 flex size-10 shrink-0 items-center justify-center rounded-[6px] bg-surface text-ink transition-colors hover:bg-background"
        >
          <X aria-hidden="true" className="size-5" strokeWidth={2.5} />
        </button>
      </div>
      <div className="max-h-[min(75vh,42rem)] overflow-y-auto p-5 sm:p-6">{children}</div>
    </dialog>
  );
}
