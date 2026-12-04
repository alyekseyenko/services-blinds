import { APP_SHORT_NAME, COMPANY_LABEL } from "@/lib/branding";
import { isCeoExclusiveAudience } from "@/lib/changelog/changelogAudience";
import { CHANGELOG_ENTRIES } from "@/lib/changelog/entries";
import type { ChangelogEntry } from "@/lib/changelog/schema";
import {
  CHANGELOG_CATEGORY_LABEL,
  CHANGELOG_SYSTEM_LABEL,
  sortChangelogForTimeline,
} from "@/lib/changelog/changelogUtils";

export type ChangelogDigestPeriod = "week" | "month";

export type ChangelogDigestRange = {
  from: string;
  to: string;
  period: ChangelogDigestPeriod | "custom";
};

function parseIsoDateOnly(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const d = new Date(`${match[1]}-${match[2]}-${match[3]}T12:00:00.000Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatIsoDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function startOfWeekMonday(ref: Date): Date {
  const d = new Date(Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth(), ref.getUTCDate(), 12));
  const day = d.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setUTCDate(d.getUTCDate() + diff);
  return d;
}

export function resolveChangelogDigestRange(options: {
  period?: ChangelogDigestPeriod | null;
  from?: string | null;
  to?: string | null;
  now?: Date;
}): ChangelogDigestRange | { error: string } {
  const now = options.now ?? new Date();
  const fromParam = options.from?.trim();
  const toParam = options.to?.trim();

  if (fromParam && toParam) {
    const fromDate = parseIsoDateOnly(fromParam);
    const toDate = parseIsoDateOnly(toParam);
    if (!fromDate || !toDate) {
      return { error: "Datas from/to inválidas. Use YYYY-MM-DD." };
    }
    if (fromDate > toDate) {
      return { error: "A data «from» não pode ser posterior a «to»." };
    }
    return { from: formatIsoDateOnly(fromDate), to: formatIsoDateOnly(toDate), period: "custom" };
  }

  const period = options.period ?? "week";
  if (period === "month") {
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 12));
    const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0, 12));
    return { from: formatIsoDateOnly(start), to: formatIsoDateOnly(end), period: "month" };
  }

  const weekStart = startOfWeekMonday(now);
  const weekEnd = new Date(weekStart);
  weekEnd.setUTCDate(weekEnd.getUTCDate() + 6);
  return { from: formatIsoDateOnly(weekStart), to: formatIsoDateOnly(weekEnd), period: "week" };
}

/** Entradas adequadas ao e-mail da equipa (sem bloco só-CEO). */
export function filterChangelogEntriesForEmailDigest(entries: ChangelogEntry[]): ChangelogEntry[] {
  return entries.filter((e) => !isCeoExclusiveAudience(e.audience));
}

export function filterChangelogEntriesByDateRange(
  entries: ChangelogEntry[],
  from: string,
  to: string
): ChangelogEntry[] {
  return entries.filter((e) => e.date >= from && e.date <= to);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatPeriodLabelPt(range: ChangelogDigestRange): string {
  const [fy, fm, fd] = range.from.split("-");
  const [ty, tm, td] = range.to.split("-");
  const fromPt = `${fd}/${fm}/${fy}`;
  const toPt = `${td}/${tm}/${ty}`;
  if (range.from === range.to) return fromPt;
  return `${fromPt} – ${toPt}`;
}

export function buildChangelogDigest(options: {
  range: ChangelogDigestRange;
  appBaseUrl?: string;
  entries?: ChangelogEntry[];
}): {
  subject: string;
  text: string;
  html: string;
  entryCount: number;
  from: string;
  to: string;
  entries: Array<{ id: string; date: string; title: string; category: string }>;
} {
  const pool = options.entries ?? CHANGELOG_ENTRIES;
  const inRange = filterChangelogEntriesByDateRange(pool, options.range.from, options.range.to);
  const entries = sortChangelogForTimeline(filterChangelogEntriesForEmailDigest(inRange));
  const periodLabel = formatPeriodLabelPt(options.range);
  const appUrl = (options.appBaseUrl ?? "https://technicians.example.com").replace(/\/$/, "");
  const digestLabel = COMPANY_LABEL || APP_SHORT_NAME;

  const subject =
    entries.length > 0
      ? `${digestLabel} — Atualizações App & CRM (${periodLabel})`
      : `${digestLabel} — Sem novidades registadas (${periodLabel})`;

  const intro =
    entries.length > 0
      ? `Resumo das novidades, melhorias e correções na App Técnicos e no Twenty CRM (${periodLabel}).`
      : `Não há entradas novas no registo de Atualizações para ${periodLabel}.`;

  const textBlocks = entries.map((e) => {
    const lines = [
      `${e.date} · ${CHANGELOG_CATEGORY_LABEL[e.category]} · ${CHANGELOG_SYSTEM_LABEL[e.system]}`,
      e.title,
      e.summary,
      ...e.highlights.map((h) => `  • ${h}`),
      "",
    ];
    return lines.join("\n");
  });

  const text = [
    intro,
    "",
    ...textBlocks,
    "Abre a app → menu Atualizações para o histórico completo (offline).",
    appUrl,
  ].join("\n");

  const htmlEntries = entries
    .map(
      (e) => `
      <article style="margin:0 0 20px;padding:16px;border:2px solid #1a1a1a;border-radius:12px;background:#fafafa;">
        <p style="margin:0 0 8px;font-size:11px;font-weight:700;text-transform:uppercase;color:#555;">
          ${escapeHtml(e.date)} · ${escapeHtml(CHANGELOG_CATEGORY_LABEL[e.category])} · ${escapeHtml(CHANGELOG_SYSTEM_LABEL[e.system])}
        </p>
        <h3 style="margin:0 0 8px;font-size:16px;font-weight:800;color:#0a0a0a;">${escapeHtml(e.title)}</h3>
        <p style="margin:0 0 10px;font-size:13px;line-height:1.45;color:#333;">${escapeHtml(e.summary)}</p>
        <ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.4;color:#1a1a1a;">
          ${e.highlights.map((h) => `<li style="margin-bottom:4px;">${escapeHtml(h)}</li>`).join("")}
        </ul>
      </article>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="pt">
<head><meta charset="utf-8"/><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:24px;background:#0a0a0a;font-family:Inter,Segoe UI,sans-serif;">
  <div style="max-width:640px;margin:0 auto;padding:28px;border:2px solid #c8ff00;border-radius:16px;background:#111;color:#f5f5f5;">
    <p style="margin:0 0 6px;font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#c8ff00;">App Técnicos · Twenty CRM</p>
    <h1 style="margin:0 0 12px;font-size:22px;font-weight:900;line-height:1.2;">Atualizações da equipa</h1>
    <p style="margin:0 0 20px;font-size:14px;line-height:1.5;color:#d4d4d4;">${escapeHtml(intro)}</p>
    ${entries.length > 0 ? htmlEntries : `<p style="font-size:14px;color:#d4d4d4;">Nada a reportar neste intervalo.</p>`}
    <p style="margin:24px 0 0;font-size:12px;color:#a3a3a3;">
      Histórico completo na app (menu <strong>Atualizações</strong>):
      <a href="${escapeHtml(appUrl)}" style="color:#c8ff00;">${escapeHtml(appUrl)}</a>
    </p>
  </div>
</body>
</html>`;

  return {
    subject,
    text,
    html,
    entryCount: entries.length,
    from: options.range.from,
    to: options.range.to,
    entries: entries.map((e) => ({
      id: e.id,
      date: e.date,
      title: e.title,
      category: e.category,
    })),
  };
}