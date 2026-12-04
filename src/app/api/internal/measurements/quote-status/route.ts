import { NextRequest, NextResponse } from "next/server";
import { upsertMeasurementQuoteLink } from "@/lib/integrations/quoting/quoteLinkRepo";
import { verifyQuotingHmacRequest } from "@/lib/integrations/quoting/verifyRequest";
import { z } from "zod";

const bodySchema = z.object({
  opportunity_id: z.string().min(1),
  sheet_id: z.string().uuid(),
  sheet_version: z.number().int().positive(),
  budget_id: z.string().min(1),
  budget_number: z.string().nullable().optional(),
  budget_status: z.string().min(1),
  total_with_tax: z.number().optional(),
  budget_url: z.string().nullable().optional(),
});

export async function POST(req: NextRequest) {
  const raw = Buffer.from(await req.arrayBuffer());
  const ok = verifyQuotingHmacRequest(
    raw,
    req.headers.get("x-quote-timestamp"),
    req.headers.get("x-quote-signature")
  );
  if (!ok) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  let parsed: z.infer<typeof bodySchema>;
  try {
    parsed = bodySchema.parse(JSON.parse(raw.toString("utf8")));
  } catch {
    return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  }

  const deleted = parsed.budget_status === "deleted";
  await upsertMeasurementQuoteLink({
    opportunity_id: parsed.opportunity_id,
    sheet_id: parsed.sheet_id,
    sheet_version: parsed.sheet_version,
    budget_id: deleted ? null : parsed.budget_id,
    budget_number: deleted ? null : (parsed.budget_number ?? null),
    budget_status: parsed.budget_status,
    total_with_tax: deleted ? 0 : (parsed.total_with_tax ?? 0),
    budget_url: deleted ? null : (parsed.budget_url ?? null),
  });

  return NextResponse.json({ ok: true });
}