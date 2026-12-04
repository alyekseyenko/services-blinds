import { isTaskActive } from "@/lib/crm/contract";
import type { Opportunity } from "@/types/admin";
import { toLisbonYmd } from "@/lib/visits/historyFilters";
import {
  normalizeVisitSiteSegments,
  parseVisitSiteTimes,
  type VisitSiteTimes,
} from "@/lib/visits/siteTimes";

/** Local calendar day start (field ops use device/admin browser locale). */
export function startOfLocalCalendarDay(ref: Date): Date {
  const d = new Date(ref);
  d.setHours(0, 0, 0, 0);
  return d;
}

function parseDueAt(dueAt: string | Date | null | undefined): Date | null {
  if (!dueAt) return null;
  const d = dueAt instanceof Date ? dueAt : new Date(dueAt);
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * Visit still active in CRM but scheduled before today — technician has not closed it.
 * Distinct from {@link isTaskOverdue}: same-day overdue stays on the day agenda until midnight.
 */
export function isVisitPendingTechnicianClosure(
  input: { status?: string | null; dueAt?: string | Date | null },
  now: Date = new Date()
): boolean {
  if (!isTaskActive(input.status)) return false;
  const due = parseDueAt(input.dueAt);
  if (!due) return false;
  const startToday = startOfLocalCalendarDay(now);
  return due.getTime() < startToday.getTime();
}

export function isOpportunityPendingTechnicianClosure(
  opp: Pick<
    Opportunity,
    "hasScheduledTask" | "taskStatus" | "status" | "scheduledAt" | "dueDate"
  >,
  now: Date = new Date()
): boolean {
  if (!opp.hasScheduledTask) return false;
  const status = opp.taskStatus ?? opp.status;
  const dueAt = opp.scheduledAt ?? opp.dueDate;
  return isVisitPendingTechnicianClosure({ status, dueAt }, now);
}

export function countOpportunitiesPendingTechnicianClosure(
  opportunities: Opportunity[],
  now: Date = new Date()
): number {
  let n = 0;
  for (const opp of opportunities) {
    if (isOpportunityPendingTechnicianClosure(opp, now)) n += 1;
  }
  return n;
}

/** Due instant strictly before today's local midnight (for bell copy, not active-task filter). */
export function isVisitDueBeforeToday(
  dueAt: string | Date | null | undefined,
  now: Date = new Date()
): boolean {
  const due = parseDueAt(dueAt);
  if (!due) return false;
  return due.getTime() < startOfLocalCalendarDay(now).getTime();
}

export const PENDING_CLOSURE_BELL_NOTE_PT =
  "Dia anterior — estava por fechar no terreno.";

/** Histórico: visita fechada num dia posterior ao agendamento ou à chegada. */
export const LATE_CLOSURE_HISTORY_LABEL_PT = "Esquecida de fechar no dia anterior";

export type VisitClosedLateInput = {
  dueAt?: string | Date | null;
  siteTimes?: VisitSiteTimes;
  markdown?: string | null;
};

function compareYmd(a: string | null, b: string | null): number {
  if (!a || !b) return 0;
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

/**
 * Visit was closed on a later calendar day (Europe/Lisbon) than scheduled or than on-site arrival —
 * inflates on-site duration averages; exclude from benchmarks and show explicit history badge.
 */
export function isVisitClosedLateFromPreviousDay(input: VisitClosedLateInput): boolean {
  const times =
    input.siteTimes ?? (input.markdown != null ? parseVisitSiteTimes(input.markdown) : {});
  const segments = normalizeVisitSiteSegments(times);
  const dueYmd = toLisbonYmd(input.dueAt ?? null);

  for (const seg of segments) {
    if (!seg.closedAt) continue;
    const arrivedYmd = toLisbonYmd(seg.arrivedAt);
    const closedYmd = toLisbonYmd(seg.closedAt);
    if (!closedYmd) continue;

    if (arrivedYmd && compareYmd(closedYmd, arrivedYmd) > 0) {
      return true;
    }
    if (dueYmd && compareYmd(closedYmd, dueYmd) > 0) {
      return true;
    }
  }

  return false;
}

export type TaskSiteTimesSource = {
  dueAt?: string | null;
  bodyV2?: { markdown?: string | null } | null;
};

/** Latest closed segment calendar day across all opportunity tasks (Lisbon). */
export function latestVisitClosedYmdFromTasks(tasks: readonly TaskSiteTimesSource[]): string | null {
  let latest: string | null = null;
  for (const t of tasks) {
    const segments = normalizeVisitSiteSegments(parseVisitSiteTimes(t.bodyV2?.markdown));
    for (const seg of segments) {
      if (!seg.closedAt) continue;
      const y = toLisbonYmd(seg.closedAt);
      if (!y) continue;
      if (!latest || compareYmd(y, latest) > 0) latest = y;
    }
  }
  return latest;
}

/**
 * Opportunity-level late close: per-task rules plus fecho (qualquer tarefa) após o agendamento
 * da tarefa representativa — alinha com a data mostrada no histórico admin/member.
 */
export function isOpportunityClosedLateFromPreviousDay(
  tasks: readonly TaskSiteTimesSource[],
  representativeDueAt?: string | Date | null
): boolean {
  for (const t of tasks) {
    if (
      isVisitClosedLateFromPreviousDay({
        dueAt: t.dueAt,
        markdown: t.bodyV2?.markdown,
      })
    ) {
      return true;
    }
  }
  const schedYmd = toLisbonYmd(representativeDueAt ?? null);
  const closedYmd = latestVisitClosedYmdFromTasks(tasks);
  if (schedYmd && closedYmd && compareYmd(closedYmd, schedYmd) > 0) {
    return true;
  }
  return false;
}

export function sortByScheduledAtAsc(
  a: { scheduledAt?: string | Date | null; dueDate?: Date | null },
  b: { scheduledAt?: string | Date | null; dueDate?: Date | null }
): number {
  const ta = parseDueAt(a.scheduledAt ?? a.dueDate)?.getTime() ?? Number.MAX_SAFE_INTEGER;
  const tb = parseDueAt(b.scheduledAt ?? b.dueDate)?.getTime() ?? Number.MAX_SAFE_INTEGER;
  return ta - tb;
}
