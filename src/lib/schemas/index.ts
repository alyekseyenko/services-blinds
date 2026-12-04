import { z } from "zod";
import { CRM_STAGES, CRM_TASK_STATUS } from "../crm/contract";
import {
  MeasurementGroupExtrasSchema,
  MeasurementLineExtrasSchema,
} from "../measurements/extendedFields";
// --- Enums and Shared Types ---
export const OpportunityStageEnum = z.enum([
  CRM_STAGES.ENTRADA,
  CRM_STAGES.TIRAR_MEDIDAS,
  CRM_STAGES.REMEDICAO,
  CRM_STAGES.ORCAMENTAR,
  CRM_STAGES.PROPOSTA,
  CRM_STAGES.MANUTENCAO,
  CRM_STAGES.REPARACAO,
  CRM_STAGES.PAGAMENTO_30,
  CRM_STAGES.ENCOMENDA,
  CRM_STAGES.PREPARACAO,
  CRM_STAGES.MARCAR_INSTALACAO,
  CRM_STAGES.AGENDAR_INSTALACAO,
  CRM_STAGES.INSTALACAO,
  CRM_STAGES.PAGAMENTO_TOTAL,
  CRM_STAGES.CONCLUIDO,
]);

export const TaskStatusEnum = z.enum([
  CRM_TASK_STATUS.AGENDADO,
  CRM_TASK_STATUS.EM_CURSO,
  CRM_TASK_STATUS.CONCLUIDO,
  CRM_TASK_STATUS.INCOMPLETO,
  CRM_TASK_STATUS.CANCELADO
]);

// --- Base Entities ---

export const ServiceItemSchema = z.object({
  opportunityId: z.string().uuid(),
  product: z.string().min(1, "Product name is required"),
  width: z.number().positive("Width must be positive"),
  height: z.number().positive("Height must be positive"),
  qty: z.number().int().positive("Quantity must be positive"),
  color: z.string().optional(),
  location: z.string().optional(),
  activation: z.string().optional(),
  material: z.string().optional(),
  fabric: z.string().optional(),
  reference: z.string().optional(),
  fixation: z.string().optional(),
  controls: z.string().optional(),
  isPrepared: z.boolean().default(false)
});

// A group of service items (typically how the UI sends them)
export const ServiceItemGroupSchema = z.object({
  type: z.string(),
  details: z
    .object({
      material: z.string().optional(),
      otherMaterial: z.string().optional(),
      ral: z.string().optional(),
      activation: z.string().optional(),
      model: z.string().optional(),
      fabric: z.string().optional(),
      reference: z.string().optional(),
      observations: z.string().optional(),
    })
    .merge(MeasurementGroupExtrasSchema)
    .optional(),
  measurements: z.array(
    z
      .object({
        id: z.string().optional(),
        qty: z.union([z.string(), z.number()]).transform((val) => Number(val)),
        width: z.union([z.string(), z.number()]).transform((val) => Number(val)),
        height: z.union([z.string(), z.number()]).transform((val) => Number(val)),
        notes: z.string().optional(),
        fixation: z.string().optional(),
        controls: z.string().optional(),
        price: z.union([z.string(), z.number()]).optional(),
        isPrepared: z.boolean().optional(),
      })
      .merge(MeasurementLineExtrasSchema)
  ),
});

export const MeasurementsPayloadSchema = z.object({
  groups: z.array(ServiceItemGroupSchema),
  /** Apontamentos do técnico para a obra inteira (não por produto). */
  generalNotes: z.string().max(4000).optional(),
});

export const ExtraServiceTypeEnum = z.enum([
  "TIRAR_MEDIDAS",
  "REMEDICAO",
  "MANUTENCAO",
  "REPARACAO",
]);

export const VisitServiceModeEnum = z.enum(["now", "later"]);

export const VisitServiceSchema = z.object({
  opportunityId: z.string().uuid(),
  name: z.string(),
  nsi: z.string().optional(),
  serviceNumber: z.string().optional(),
  stage: z.string().optional(),
  serviceType: z.string(),
  mode: VisitServiceModeEnum,
  isPrimary: z.boolean(),
  createdOnSite: z.boolean().optional(),
  clientRequestId: z.string().optional(),
  pendingSync: z.boolean().optional(),
  paymentMethod: z.string().optional(),
  paymentDetail: z.string().max(500).optional(),
  amountExVatEuros: z.number().positive().optional(),
});

const ExtraServicePaymentMethodEnum = z.enum([
  "tpa_local",
  "tpa_sede",
  "transferencia",
  "numerario_local",
  "numerario_sede",
  "outros",
]);

function extraRepairPaymentRefine(
  val: {
    serviceType: string;
    mode?: "now" | "later";
    paymentMethod?: string;
    paymentDetail?: string;
  },
  ctx: z.RefinementCtx
) {
  const mode = val.mode ?? "now";
  if (val.serviceType !== "REPARACAO" || mode === "later") return;
  if (!val.paymentMethod) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["paymentMethod"],
      message: "Indique a forma de pagamento da reparação extra feita agora.",
    });
    return;
  }
  if (val.paymentMethod === "outros" && !val.paymentDetail?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["paymentDetail"],
      message: "Descreva o motivo quando escolhe Outros.",
    });
  }
}

export const CreateVisitServicePayloadSchema = z
  .object({
    taskId: z.string().uuid(),
    clientRequestId: z.string().min(8).max(64),
    serviceType: ExtraServiceTypeEnum,
    mode: VisitServiceModeEnum.optional(),
    notes: z.string().max(4000).optional(),
    measurements: MeasurementsPayloadSchema.optional(),
    paymentMethod: ExtraServicePaymentMethodEnum.optional(),
    paymentDetail: z.string().max(500).optional(),
    amountExVatEuros: z.number().positive().optional(),
    amountRevisedFromExVatEuros: z.number().positive().optional(),
  })
  .superRefine(extraRepairPaymentRefine);

export const UpdateVisitServicePayloadSchema = z
  .object({
    taskId: z.string().uuid(),
    opportunityId: z.string().uuid(),
    serviceType: ExtraServiceTypeEnum,
    mode: VisitServiceModeEnum.optional(),
    notes: z.string().max(4000).optional(),
    measurements: MeasurementsPayloadSchema.optional(),
    paymentMethod: ExtraServicePaymentMethodEnum.optional(),
    paymentDetail: z.string().max(500).optional(),
    amountExVatEuros: z.number().positive().optional(),
    amountRevisedFromExVatEuros: z.number().positive().optional(),
  })
  .superRefine(extraRepairPaymentRefine);

export const DeleteVisitServicePayloadSchema = z.object({
  taskId: z.string().uuid(),
  opportunityId: z.string().uuid(),
});

// --- Distributed Sync & Conflict Detection ---

export const VersionedEntitySchema = z.object({
  id: z.string(),
  version: z.number().int().nonnegative().default(1),
  updatedAt: z.string(),
  clientUpdatedAt: z.string().optional(),
});

export const SyncConflictSchema = z.object({
  entityId: z.string(),
  entityType: z.enum(["TASK", "OPPORTUNITY", "MEASUREMENT"]),
  serverVersion: z.number().int(),
  clientVersion: z.number().int(),
  serverState: z.record(z.string(), z.any()),
  clientState: z.record(z.string(), z.any()),
  conflictResolution: z.enum(["SERVER_WINS", "CLIENT_WINS", "MANUAL_MERGE"]).default("MANUAL_MERGE"),
});

export type OpportunityStage = z.infer<typeof OpportunityStageEnum>;
export type TaskStatus = z.infer<typeof TaskStatusEnum>;
export type ServiceItem = z.infer<typeof ServiceItemSchema>;
export type ServiceItemGroup = z.infer<typeof ServiceItemGroupSchema>;
export type MeasurementsPayload = z.infer<typeof MeasurementsPayloadSchema>;
export type ExtraServiceType = z.infer<typeof ExtraServiceTypeEnum>;
export type VisitServiceMode = z.infer<typeof VisitServiceModeEnum>;
export type VisitService = z.infer<typeof VisitServiceSchema>;
export type CreateVisitServicePayload = z.infer<typeof CreateVisitServicePayloadSchema>;
export type UpdateVisitServicePayload = z.infer<typeof UpdateVisitServicePayloadSchema>;
export type DeleteVisitServicePayload = z.infer<typeof DeleteVisitServicePayloadSchema>;
export type VersionedEntity = z.infer<typeof VersionedEntitySchema>;
export type SyncConflict = z.infer<typeof SyncConflictSchema>;

export * from "./ceoMetrics";
export * from "./auth";
export * from "./measurementSheet";

