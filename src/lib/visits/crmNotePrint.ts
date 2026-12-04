import { COMPANY_LABEL } from "@/lib/branding";
import { formatNoteBodyForDisplay, formatNoteTitleForDisplay } from "@/lib/noteDisplay";
import { formatTaskStatusPt } from "@/lib/taskStatusLabels";
import type { Opportunity } from "@/types/admin";

export type CrmNotePrintNote = {
  title?: string | null;
  body: string;
  createdAt: string;
};

export type CrmNotePrintContext = {
  serviceNumber?: string;
  nsi?: string;
  client: string;
  address: string;
  navigationAddress?: string;
  phones: string[];
  email?: string;
  clientNif?: string | null;
  serviceTitle?: string;
  visitStatusLabel?: string;
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatPhones(phones: string[]): string {
  const unique = [...new Set(phones.map((p) => p.trim()).filter(Boolean))];
  return unique.join(" · ") || "—";
}

function formatNoteDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("pt-PT", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function opportunityToCrmNotePrintContext(opp: Opportunity): CrmNotePrintContext {
  const phones =
    opp.pointOfContactPhones && opp.pointOfContactPhones.length > 0
      ? opp.pointOfContactPhones
      : opp.pointOfContactPhone
        ? [opp.pointOfContactPhone]
        : [];

  return {
    serviceNumber: opp.serviceNumber,
    nsi: opp.nsi,
    client: opp.client || "Cliente",
    address: opp.address || "—",
    navigationAddress: opp.navigationAddress,
    phones,
    email: opp.pointOfContactEmail,
    clientNif: opp.clientNif,
    serviceTitle: opp.title,
    visitStatusLabel: formatTaskStatusPt(opp.taskStatus || opp.status),
  };
}

function row(label: string, value: string): string {
  if (!value || value === "—") return "";
  return `<tr><th scope="row">${escapeHtml(label)}</th><td>${escapeHtml(value)}</td></tr>`;
}

export function buildCrmNotePrintHtml(
  ctx: CrmNotePrintContext,
  note: CrmNotePrintNote
): string {
  const title = formatNoteTitleForDisplay(note.title);
  const body = formatNoteBodyForDisplay(note.body);
  const printedAt = new Date().toLocaleString("pt-PT", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const serviceLine = [
    ctx.serviceNumber ? `N.º ${ctx.serviceNumber}` : null,
    ctx.nsi && ctx.nsi !== "N/A" ? `NSI ${ctx.nsi}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const rows = [
    row("Serviço", serviceLine || "—"),
    row("Cliente", ctx.client),
    row("Morada", ctx.address),
    ctx.navigationAddress && ctx.navigationAddress !== ctx.address
      ? row("Morada (GPS)", ctx.navigationAddress)
      : "",
    row("Telefone", formatPhones(ctx.phones)),
    row("Email", ctx.email?.trim() || ""),
    row("NIF", ctx.clientNif?.trim() || ""),
    row("Tipo de visita", ctx.serviceTitle?.trim() || ""),
    row("Estado da visita", ctx.visitStatusLabel?.trim() || ""),
    row("Nota criada em", formatNoteDate(note.createdAt)),
    row("Impresso em", printedAt),
  ].join("");

  const bodyHtml = escapeHtml(body)
    .split("\n")
    .join("<br />");

  return `<!DOCTYPE html>
<html lang="pt-PT">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)} — ${escapeHtml(ctx.client)}</title>
  <style>
    @page { margin: 16mm; }
  body {
      font-family: system-ui, "Segoe UI", sans-serif;
      font-size: 11pt;
      line-height: 1.45;
      color: #111;
      max-width: 720px;
      margin: 0 auto;
      padding: 8px;
    }
    h1 {
      font-size: 14pt;
      margin: 0 0 4px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .brand {
      font-size: 9pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #444;
      margin-bottom: 12px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 0 0 16px;
      font-size: 10pt;
    }
    th, td {
      border: 1px solid #ccc;
      padding: 6px 8px;
      vertical-align: top;
      text-align: left;
    }
    th {
      width: 34%;
      font-weight: 700;
      background: #f4f4f4;
    }
    h2 {
      font-size: 12pt;
      margin: 0 0 8px;
    }
    .note-body {
      white-space: normal;
      border: 2px solid #111;
      border-radius: 8px;
      padding: 12px 14px;
      font-size: 11pt;
      font-weight: 500;
    }
  </style>
</head>
<body>
  <p class="brand">${escapeHtml(COMPANY_LABEL)}</p>
  <h1>Ficha de nota — cliente</h1>
  <table>${rows}</table>
  <h2>${escapeHtml(title)}</h2>
  <div class="note-body">${bodyHtml || "—"}</div>
</body>
</html>`;
}

/** Dispara impressão via iframe oculto (evita bloqueio de pop-ups). */
export function printCrmNoteSheet(ctx: CrmNotePrintContext, note: CrmNotePrintNote): void {
  if (typeof document === "undefined") return;

  const html = buildCrmNotePrintHtml(ctx, note);
  const iframe = document.createElement("iframe");
  iframe.setAttribute("title", "Impressão da nota do CRM");
  iframe.setAttribute("aria-hidden", "true");
  iframe.style.cssText =
    "position:fixed;width:0;height:0;border:0;clip:rect(0,0,0,0);overflow:hidden";
  document.body.appendChild(iframe);

  const frameWindow = iframe.contentWindow;
  const frameDoc = frameWindow?.document;
  if (!frameWindow || !frameDoc) {
    iframe.remove();
    return;
  }

  frameDoc.open();
  frameDoc.write(html);
  frameDoc.close();

  const runPrint = () => {
    try {
      frameWindow.focus();
      frameWindow.print();
    } catch {
      /* ignore */
    }
    window.setTimeout(() => {
      iframe.remove();
    }, 1500);
  };

  if (frameDoc.readyState === "complete") {
    window.setTimeout(runPrint, 0);
  } else {
    iframe.addEventListener("load", runPrint, { once: true });
  }
}