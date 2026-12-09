"use client";

import { cn } from "@/lib/utils";
import { useState } from "react";
import { Dialog } from "./dialog";

interface ConfirmDialogProps {
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}

/** Pergunta antes de uma ação que não dá para desfazer pelo site. */
export function ConfirmDialog({ title, description, confirmLabel, destructive, onConfirm, onClose }: ConfirmDialogProps) {
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog onClose={busy ? () => undefined : onClose} labelledBy="confirmar-titulo" className="sm:max-w-md">
      <div className="p-6">
        <h2 id="confirmar-titulo" className="font-serif text-2xl font-medium text-foreground">
          {title}
        </h2>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">{description}</p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            data-autofocus
            className="inline-flex h-12 items-center justify-center rounded-md border border-border px-5 text-base font-medium text-foreground hover:bg-accent disabled:opacity-60"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={busy}
            className={cn(
              "inline-flex h-12 items-center justify-center rounded-md px-5 text-base font-semibold text-white disabled:opacity-60",
              destructive ? "bg-destructive hover:bg-destructive/90" : "bg-primary hover:bg-primary/90",
            )}
          >
            {busy ? "Aguarde…" : confirmLabel}
          </button>
        </div>
      </div>
    </Dialog>
  );
}
