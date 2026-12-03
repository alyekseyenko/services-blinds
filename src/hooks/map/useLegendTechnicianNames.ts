import { useMemo } from "react";
import { collectLegendTechnicianNames } from "@/lib/map/legendTechnicians";
import { syncTechnicianColorRoster } from "@/lib/map/technicianPalette";

export function useLegendTechnicianNames(input: {
  tasks: Array<{ technician?: string | null }>;
  allOpportunities: Array<{ technician?: string | null }>;
  dayHistoryOpportunities: Array<{ technician?: string | null }>;
  techniciansLocations: Array<{ technicianName: string }>;
  knownTechnicianNames?: string[];
}): string[] {
  const {
    tasks,
    allOpportunities,
    dayHistoryOpportunities,
    techniciansLocations,
    knownTechnicianNames = [],
  } = input;
  return useMemo(() => {
    const names = collectLegendTechnicianNames({
      taskTechnicians: [
        ...knownTechnicianNames,
        ...tasks.map((task) => task.technician),
        ...allOpportunities.map((opp) => opp.technician),
        ...dayHistoryOpportunities.map((opp) => opp.technician),
      ],
      liveTechnicianNames: techniciansLocations.map((tech) => tech.technicianName),
    });
    syncTechnicianColorRoster(names);
    return names;
  }, [tasks, allOpportunities, dayHistoryOpportunities, techniciansLocations, knownTechnicianNames]);
}
