"use client";

import { useMemo, useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { filterChangelogEntriesForRole } from "@/lib/changelog/changelogAudience";
import { projectChangelogEntryForRole } from "@/lib/changelog/changelogDisplay";
import { CHANGELOG_ENTRIES } from "@/lib/changelog/entries";
import {
  CHANGELOG_CATEGORY_CHIP_CLASS,
  CHANGELOG_CATEGORY_LABEL,
  CHANGELOG_SYSTEM_LABEL,
  filterChangelogEntries,
  groupChangelogByDay,
  groupChangelogByMonth,
  isChangelogEntryUnread,
  sortChangelogForTimeline,
} from "@/lib/changelog/changelogUtils";
import type { ChangelogCategory, ChangelogSystem } from "@/lib/changelog/schema";
import type { AppRole } from "@/lib/schemas/auth";
import { cn } from "@/lib/cn";

type SystemFilter = "all" | ChangelogSystem;
type CategoryFilter = "all" | ChangelogCategory;

export function ChangelogSheet(props: {
  open: boolean;
  onClose: () => void;
  viewerRole: AppRole;
  /** Snapshot ao abrir — entradas mais recentes que isto mostram etiqueta «Novo». */
  lastSeenIdAtOpen: string | null;
}) {
  const { open, onClose, lastSeenIdAtOpen, viewerRole } = props;
  const [systemFilter, setSystemFilter] = useState<SystemFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [query, setQuery] = useState("");

  const visibleForRole = useMemo(
    () => filterChangelogEntriesForRole(CHANGELOG_ENTRIES, viewerRole),
    [viewerRole]
  );

  const displayedForRole = useMemo(
    () => visibleForRole.map((e) => projectChangelogEntryForRole(e, viewerRole)),
    [visibleForRole, viewerRole]
  );

  const filtered = useMemo(
    () =>
      sortChangelogForTimeline(
        filterChangelogEntries(displayedForRole, {
          system: systemFilter,
          category: categoryFilter,
          query,
        })
      ),
    [displayedForRole, systemFilter, categoryFilter, query]
  );

  const groups = useMemo(() => groupChangelogByMonth(filtered), [filtered]);

  const systemTabs: { id: SystemFilter; label: string }[] = [
    { id: "all", label: "Tudo" },
    { id: "app", label: "App Técnicos" },
    { id: "twenty", label: "Twenty CRM" },
  ];
  const categoryTabs: { id: CategoryFilter; label: string }[] = [
    { id: "all", label: "Todos os tipos" },
    { id: "novidade", label: CHANGELOG_CATEGORY_LABEL.novidade },
    { id: "melhoria", label: CHANGELOG_CATEGORY_LABEL.melhoria },
    { id: "correcao", label: CHANGELOG_CATEGORY_LABEL.correcao },
  ];

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Atualizações"
      description="Novas funções, melhorias e correções de bugs na app e no Twenty CRM."
      fullScreen
      priority="elevated"
      flexBody
      panelDataTour="changelog-sheet"
    >
      <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col gap-3 px-4 pb-6 pt-1">
        <div className="space-y-1.5">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Pesquisar atualizações…"
            className="ds-input min-h-11 w-full px-3 text-sm font-semibold"
            aria-label="Pesquisar atualizações"
          />
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar atualizações">
            {systemTabs.map((tab) => {
              const active = systemFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSystemFilter(tab.id)}
                  className={cn(
                    "min-h-12 rounded-lg border px-2.5 text-xs font-bold md:min-h-10",
                    active
                      ? "border-border-strong bg-neon text-neon-foreground"
                      : "border-border bg-card text-foreground"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
            <span className="hidden h-5 w-px self-center bg-border sm:inline-block" aria-hidden />
            {categoryTabs.map((tab) => {
              const active = categoryFilter === tab.id;
              return (
                <button
                  key={`cat-${tab.id}`}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={cn(
                    "min-h-12 rounded-lg border px-2.5 text-xs font-bold md:min-h-10",
                    active
                      ? "border-border-strong bg-neon text-neon-foreground"
                      : "border-border bg-card text-foreground"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain">
          {groups.length === 0 ? (
            <p className="px-1 text-sm font-semibold text-muted-foreground">
              Nenhuma atualização corresponde à pesquisa.
            </p>
          ) : (
            groups.map((group) => (
              <section key={group.monthKey} className="space-y-4">
                <h3 className="sticky top-0 z-[1] border-b-2 border-border-strong bg-card px-1 py-2 text-xs font-black uppercase tracking-wider text-muted-foreground">
                  {group.label}
                </h3>
                {groupChangelogByDay(group.entries).map((day) => (
                  <div
                    key={day.dayKey}
                    className="relative space-y-3 border-l-2 border-primary/40 pl-4 ml-1"
                  >
                    <p className="text-xs font-black uppercase tracking-wide text-foreground">
                      {day.label}
                    </p>
                    <ul className="space-y-3">
                      {day.entries.map((entry) => {
                        const isNew = isChangelogEntryUnread(
                          entry,
                          visibleForRole,
                          lastSeenIdAtOpen
                        );
                        return (
                          <li
                            key={entry.id}
                            className="relative rounded-2xl border-2 border-border-strong bg-card p-4"
                          >
                            <span
                              className="absolute -left-[21px] top-5 hidden h-2.5 w-2.5 rounded-full border-2 border-border-strong bg-primary sm:block"
                              aria-hidden
                            />
                            <div className="mb-2 flex flex-wrap items-center gap-2">
                              {isNew ? (
                                <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-black uppercase text-primary-foreground">
                                  Novo
                                </span>
                              ) : null}
                              <span
                                className={cn(
                                  "rounded-md px-2 py-0.5 text-xs font-black uppercase",
                                  CHANGELOG_CATEGORY_CHIP_CLASS[entry.category]
                                )}
                              >
                                {CHANGELOG_CATEGORY_LABEL[entry.category]}
                              </span>
                              <span className="rounded-md border border-border bg-muted px-2 py-0.5 text-xs font-bold text-foreground">
                                {CHANGELOG_SYSTEM_LABEL[entry.system]}
                              </span>
                            </div>
                            <h4 className="text-sm font-bold text-foreground">{entry.title}</h4>
                            <p className="mt-2 text-xs font-medium leading-relaxed text-muted-foreground">
                              {entry.summary}
                            </p>
                            <ul className="mt-3 space-y-1.5 border-t border-border pt-3">
                              {entry.highlights.map((line) => (
                                <li
                                  key={line}
                                  className="flex gap-2 text-xs font-semibold leading-snug text-foreground"
                                >
                                  <span className="text-primary-ink" aria-hidden>
                                    ·
                                  </span>
                                  <span>{line}</span>
                                </li>
                              ))}
                            </ul>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </section>
            ))
          )}
        </div>
      </div>
    </Sheet>
  );
}