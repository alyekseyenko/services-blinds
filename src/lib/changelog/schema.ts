import { z } from "zod";

export const ChangelogSystemSchema = z.enum(["app", "twenty", "both"]);
export const ChangelogCategorySchema = z.enum(["novidade", "melhoria", "correcao"]);
export const ChangelogAudienceSchema = z.enum(["todos", "tecnicos", "admin", "armazem", "ceo"]);

export const ChangelogEntrySchema = z.object({
  id: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/, "id deve ser YYYY-MM-DD-slug"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  version: z.string().optional(),
  system: ChangelogSystemSchema,
  category: ChangelogCategorySchema,
  audience: z.array(ChangelogAudienceSchema).min(1),
  title: z.string().min(3).max(120),
  summary: z.string().min(10).max(500),
  highlights: z.array(z.string().min(3).max(200)).min(1).max(5),
});

export type ChangelogEntry = z.infer<typeof ChangelogEntrySchema>;
export type ChangelogSystem = z.infer<typeof ChangelogSystemSchema>;
export type ChangelogCategory = z.infer<typeof ChangelogCategorySchema>;
export type ChangelogAudience = z.infer<typeof ChangelogAudienceSchema>;

export const CHANGELOG_ENTRIES_SCHEMA = z.array(ChangelogEntrySchema).min(1);