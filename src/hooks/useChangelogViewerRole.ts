"use client";

import { useSession } from "next-auth/react";
import { AppRoleSchema, type AppRole } from "@/lib/schemas/auth";

export function useChangelogViewerRole(fallback: AppRole = "technician"): AppRole {
  const { data: session } = useSession();
  const parsed = AppRoleSchema.safeParse(session?.user?.role);
  return parsed.success ? parsed.data : fallback;
}