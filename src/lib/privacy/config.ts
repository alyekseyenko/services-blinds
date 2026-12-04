import "server-only";

import { z } from "zod";
import { COMPANY_LABEL } from "@/lib/branding";

const optionalTrimmed = z.preprocess((value) => {
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}, z.string().min(1).optional());

const privacyEnvSchema = z.object({
  PRIVACY_CONTROLLER_NAME: optionalTrimmed,
  PRIVACY_CONTROLLER_NIF: optionalTrimmed,
  PRIVACY_CONTROLLER_ADDRESS: optionalTrimmed,
  PRIVACY_CONTACT_EMAIL: z.preprocess((value) => {
    if (typeof value !== "string") return value;
    const trimmed = value.trim();
    return trimmed === "" ? undefined : trimmed;
  }, z.string().email().optional()),
});

export type PrivacyController = {
  name: string;
  nif: string | null;
  address: string | null;
  contactEmail: string | null;
};

export function getPrivacyController(): PrivacyController {
  const parsed = privacyEnvSchema.safeParse({
    PRIVACY_CONTROLLER_NAME: process.env.PRIVACY_CONTROLLER_NAME,
    PRIVACY_CONTROLLER_NIF: process.env.PRIVACY_CONTROLLER_NIF,
    PRIVACY_CONTROLLER_ADDRESS: process.env.PRIVACY_CONTROLLER_ADDRESS,
    PRIVACY_CONTACT_EMAIL: process.env.PRIVACY_CONTACT_EMAIL,
  });

  const data = parsed.success ? parsed.data : {};

  return {
    name: data.PRIVACY_CONTROLLER_NAME ?? COMPANY_LABEL,
    nif: data.PRIVACY_CONTROLLER_NIF ?? null,
    address: data.PRIVACY_CONTROLLER_ADDRESS ?? null,
    contactEmail: data.PRIVACY_CONTACT_EMAIL ?? null,
  };
}