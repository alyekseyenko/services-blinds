import { canonicalTechnicianName } from "@/lib/technicianIdentity";
import { isUnassignedTechnicianName } from "@/lib/map/legendTechnicians";

/**
 * Cores afastadas no círculo (sem verdes): o verde #10B981 fica só para
 * «sem técnico». Tons próximos (dois azuis, dois laranjas) foram retirados.
 */
export const TECHNICIAN_COLOR_PALETTE = [
  "#C11B15",
  "#DC6D18",
  "#B89C14",
  "#16B2CA",
  "#145BB8",
  "#6015C1",
  "#BA17D3",
  "#B81487",
  "#DC184D",
  "#9C3211",
  "#11249C",
  "#9C118A",
] as const;

/** Bolinha verde = visita sem técnico. Não entra na paleta dos técnicos. */
export const UNASSIGNED_TECHNICIAN_COLOR = "#10B981";

let roster: string[] = [];

function normalizeRoster(names: readonly string[]): string[] {
  const unique = new Set<string>();
  for (const value of names) {
    const name = canonicalTechnicianName(value);
    if (!name || isUnassignedTechnicianName(name)) continue;
    unique.add(name);
  }
  return [...unique].sort((a, b) => a.localeCompare(b, "pt-PT"));
}

/**
 * Lista ordenada de técnicos visíveis. Cada índice recebe uma cor da paleta,
 * por isso dois nomes diferentes nunca partilham a mesma cor enquanto couberem
 * na paleta. Uma lista maior substitui uma mais curta; uma mais curta não
 * encolhe a atribuição já feita neste ecrã.
 */
export function syncTechnicianColorRoster(names: readonly string[]): void {
  const next = normalizeRoster(names);
  if (next.length === 0) return;
  if (next.length < roster.length) return;
  if (next.join("\0") === roster.join("\0")) return;
  roster = next;
}

export function resetTechnicianColorRoster(): void {
  roster = [];
}

export function technicianColorRoster(): readonly string[] {
  return roster;
}

function colorAt(index: number): string {
  if (index < TECHNICIAN_COLOR_PALETTE.length) {
    return TECHNICIAN_COLOR_PALETTE[index]!;
  }
  const hue = (index * 47) % 360;
  const shifted = hue >= 145 && hue <= 175 ? (hue + 50) % 360 : hue;
  return hslToHex(shifted, 78, index % 2 === 0 ? 36 : 48);
}

function stableHash(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 33 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function getTechnicianColor(technicianName: string | null | undefined): string {
  if (isUnassignedTechnicianName(technicianName) || !technicianName?.trim()) {
    return UNASSIGNED_TECHNICIAN_COLOR;
  }
  const key = canonicalTechnicianName(technicianName);
  if (!key || isUnassignedTechnicianName(key)) return UNASSIGNED_TECHNICIAN_COLOR;

  if (roster.length === 0) {
    return TECHNICIAN_COLOR_PALETTE[stableHash(key) % TECHNICIAN_COLOR_PALETTE.length]!;
  }

  const index = roster.indexOf(key);
  if (index >= 0) return colorAt(index);

  const used = new Set(roster.map((_, i) => colorAt(i)));
  const start = stableHash(key) % TECHNICIAN_COLOR_PALETTE.length;
  for (let step = 0; step < TECHNICIAN_COLOR_PALETTE.length; step++) {
    const color = TECHNICIAN_COLOR_PALETTE[(start + step) % TECHNICIAN_COLOR_PALETTE.length]!;
    if (!used.has(color)) return color;
  }
  return colorAt(roster.length);
}

function hslToHex(h: number, s: number, l: number): string {
  const sat = s / 100;
  const lig = l / 100;
  const c = (1 - Math.abs(2 * lig - 1)) * sat;
  const hp = h / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r = 0;
  let g = 0;
  let b = 0;
  if (hp < 1) [r, g, b] = [c, x, 0];
  else if (hp < 2) [r, g, b] = [x, c, 0];
  else if (hp < 3) [r, g, b] = [0, c, x];
  else if (hp < 4) [r, g, b] = [0, x, c];
  else if (hp < 5) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const m = lig - c / 2;
  const to = (n: number) =>
    Math.round((n + m) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${to(r)}${to(g)}${to(b)}`;
}
