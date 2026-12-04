"use client";

import AddVisitServiceSheet from "@/components/dashboard/AddVisitServiceSheet";
import type { VisitService } from "@/lib/schemas";
import type { Task } from "@/types";

type QueueEnqueueVisitService = (
  payload: Record<string, unknown>
) => Promise<{ success: boolean; queued: boolean; error?: string; opportunityId?: string }>;

export function TaskDrawerAddServiceOverlay(props: {
  show: boolean;
  isAssistantOnVisit: boolean;
  task: Task & { id: string };
  isOnline: boolean;
  editingService: VisitService | null;
  onClose: () => void;
  onSaved: () => void;
  enqueueVisitService: QueueEnqueueVisitService;
  technicianId?: string;
}) {
  const {
    show,
    isAssistantOnVisit,
    task,
    isOnline,
    editingService,
    onClose,
    onSaved,
    enqueueVisitService,
    technicianId,
  } = props;

  if (!show || isAssistantOnVisit) return null;

  return (
    <AddVisitServiceSheet
      task={task}
      isOnline={isOnline}
      editService={editingService}
      onClose={onClose}
      onSaved={onSaved}
      enqueueVisitService={enqueueVisitService}
      technicianId={technicianId}
    />
  );
}