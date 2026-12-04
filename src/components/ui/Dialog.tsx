"use client";

import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useBackToClose } from "@/hooks/useBackToClose";
import { IconButton } from "@/components/ui/IconButton";
import { cn } from "@/lib/cn";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  /** default: card ~32rem; wide: painel largo para formulários de agendamento */
  size?: "default" | "wide";
  /** false: o corpo não faz scroll — útil com colunas e listas com scroll interno */
  scrollBody?: boolean;
  className?: string;
  /** Alvo do guia (admin agendamento) */
  panelDataTour?: string;
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "default",
  scrollBody = true,
  className = "",
  panelDataTour,
}: DialogProps) {
  const titleId = useId();
  const trapRef = useFocusTrap(open);
  const [mounted, setMounted] = useState(false);
  useBackToClose(open, onClose, `dialog-${title}`);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const scheduleTourRoot = panelDataTour === "admin-schedule-modal";
  const wideFullMobile = size === "wide";

  const dialogTree = (
    <div
      className={cn(
        "fixed inset-0 flex bg-scrim",
        wideFullMobile ? "max-sm:items-stretch max-sm:p-0" : "items-center justify-center p-4",
        scheduleTourRoot || panelDataTour === "admin-mass-schedule-modal"
          ? "admin-schedule-dialog-root z-[9998]"
          : "z-[9998]",
        size === "wide"
          ? "items-center justify-center p-3 sm:p-5 max-sm:items-stretch max-sm:p-0"
          : "items-center justify-center p-4"
      )}
      role="presentation"
      data-tour={
        panelDataTour === "admin-mass-schedule-modal"
          ? "admin-mass-schedule-dialog-root"
          : scheduleTourRoot
            ? "admin-schedule-dialog-root"
            : undefined
      }
      onClick={onClose}
    >
      <div
        ref={trapRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? `${titleId}-desc` : undefined}
        className={cn(
          "flex w-full flex-col overflow-hidden border-2 border-border-strong bg-card",
          wideFullMobile &&
            "max-sm:max-h-[100dvh] max-sm:max-w-none max-sm:rounded-none max-sm:border-0",
          size === "wide"
            ? "max-h-[min(92dvh,900px)] max-w-[min(100%,56rem)] rounded-2xl"
            : "max-h-[min(85dvh,720px)] max-w-lg rounded-2xl",
          className
        )}
        data-tour={panelDataTour}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between border-b-2 border-border-strong px-5 py-4 safe-top max-sm:pt-[max(1rem,env(safe-area-inset-top))] sm:px-6">
          <div>
            <h2 id={titleId} className="ds-title text-base tracking-tight text-foreground">
              {title}
            </h2>
            {description && (
              <p id={`${titleId}-desc`} className="mt-1 text-sm font-semibold text-muted-foreground">
                {description}
              </p>
            )}
          </div>
          <IconButton aria-label="Fechar" variant="ghost" size="sm" onClick={onClose}>
            <X className="h-5 w-5" />
          </IconButton>
        </div>
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div
            className={cn(
              "min-h-0 flex-1 p-4 sm:p-5",
              scrollBody ? "overflow-y-auto overscroll-contain" : "flex flex-col overflow-hidden",
              scrollBody && !footer && "safe-bottom pb-4 max-md:landscape:py-3"
            )}
          >
            {children}
          </div>
          {footer ? (
            <div className="shrink-0 border-t-2 border-border-strong bg-muted px-5 py-4 safe-bottom sm:px-6">
              {footer}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );

  if (!mounted || typeof document === "undefined") {
    return dialogTree;
  }

  return createPortal(dialogTree, document.body);
}