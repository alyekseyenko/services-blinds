"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { MeasurementSheet } from "@/lib/schemas/measurementSheet";
import { Panel } from "@/components/ui/Panel";
import { formatMeasurementVersionStamp } from "@/lib/measurements/versionStamp";
import { sheetHeaderDisplay } from "@/lib/measurements/sheetCrmHeader";
import { measurementClientContactFields } from "@/lib/measurements/clientContactDisplay";
import { MeasurementSheetClientContact } from "@/components/features/measurements/MeasurementSheetClientContact";
import { toTelHref } from "@/lib/crm/phones";
import { cn } from "@/lib/cn";

type Props = {
  sheet: MeasurementSheet;
  phoneLayout: boolean;
  totalUnits: number;
};

function stripAddress(address: string): string {
  const t = address.trim();
  if (t.length <= 48) return t || "—";
  return `${t.slice(0, 45)}…`;
}

export function MeasurementSheetSummaryPanel({ sheet, phoneLayout, totalUnits }: Props) {
  const [open, setOpen] = useState(phoneLayout);

  const phone = sheet.clientPhone?.trim();
  const contactFields = measurementClientContactFields(sheet);

  const stripTextParts = [
    sheet.technicianName,
    sheet.recordedAtIso ? formatMeasurementVersionStamp(sheet.recordedAtIso) : null,
    sheet.address ? stripAddress(sheet.address) : null,
  ].filter(Boolean);

  return (
    <Panel className="overflow-hidden p-0">
      <button
        type="button"
        className="flex w-full min-h-12 flex-col gap-2 px-4 py-3 text-left sm:flex-row sm:items-center sm:justify-between"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold text-muted-foreground">
          {stripTextParts.map((part, i) => (
            <span key={part} className="inline-flex items-center gap-2 text-foreground">
              {i > 0 ? <span className="text-muted-foreground" aria-hidden>·</span> : null}
              {part}
            </span>
          ))}
          {phone ? (
            <span className="inline-flex items-center gap-2">
              {stripTextParts.length > 0 ? <span className="text-muted-foreground" aria-hidden>·</span> : null}
              <a
                href={toTelHref(phone)}
                onClick={(e) => e.stopPropagation()}
                className="text-info-fg underline-offset-2 hover:underline"
              >
                {phone}
              </a>
            </span>
          ) : null}
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-black text-primary-ink">
          Dados do cliente e ficha
          <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} aria-hidden />
        </span>
      </button>
      {open ? (
        <div className="grid grid-cols-1 gap-4 border-t border-border px-4 py-4 lg:grid-cols-2 lg:items-start">
          <div className="min-w-0 lg:order-1">
            <h3 className="mb-3 text-xs font-black uppercase tracking-wider text-muted-foreground">
              Serviço e ficha
            </h3>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <dt className="ds-kicker">N.º serviço</dt>
                <dd className="ds-num text-sm font-bold">{sheetHeaderDisplay(sheet.serviceNumber)}</dd>
              </div>
              <div>
                <dt className="ds-kicker">NSI</dt>
                <dd className="ds-num text-sm font-bold">{sheetHeaderDisplay(sheet.nsi)}</dd>
              </div>
              {sheet.serviceLabel ? (
                <div>
                  <dt className="ds-kicker">Serviço</dt>
                  <dd className="text-sm font-bold">{sheet.serviceLabel}</dd>
                </div>
              ) : null}
              {sheet.technicianName ? (
                <div>
                  <dt className="ds-kicker">Técnico</dt>
                  <dd className="text-sm font-bold">{sheet.technicianName}</dd>
                </div>
              ) : null}
              {sheet.recordedAtIso ? (
                <div>
                  <dt className="ds-kicker">Nesta versão</dt>
                  <dd className="text-sm font-bold">
                    {formatMeasurementVersionStamp(sheet.recordedAtIso)}
                  </dd>
                </div>
              ) : null}
              {sheet.visitDateIso ? (
                <div>
                  <dt className="ds-kicker">Visita marcada</dt>
                  <dd className="text-sm font-bold">
                    {formatMeasurementVersionStamp(sheet.visitDateIso)}
                  </dd>
                </div>
              ) : null}
              {sheet.remeasureLabel?.trim() ? (
                <div className="sm:col-span-2">
                  <dt className="ds-kicker">Medidas retificadas</dt>
                  <dd className="text-sm font-bold">{sheet.remeasureLabel}</dd>
                </div>
              ) : null}
              {sheet.version ? (
                <div>
                  <dt className="ds-kicker">Versão</dt>
                  <dd className="text-sm font-bold">
                    v{sheet.version}
                    {sheet.editedByName?.trim() ? ` · Editado por ${sheet.editedByName.trim()}` : ""}
                  </dd>
                </div>
              ) : null}
              <div>
                <dt className="ds-kicker">Produtos / unidades</dt>
                <dd className="text-sm font-bold">
                  {sheet.groups.length} · {totalUnits}
                </dd>
              </div>
              {contactFields.length === 0 && phoneLayout ? (
                <div className="sm:col-span-2 text-xs text-muted-foreground">
                  Sem contactos adicionais na ficha.
                </div>
              ) : null}
            </dl>
          </div>
          <MeasurementSheetClientContact sheet={sheet} />
        </div>
      ) : null}
    </Panel>
  );
}