import { NextRequest, NextResponse } from "next/server";
import {
  buildChangelogDigest,
  resolveChangelogDigestRange,
  type ChangelogDigestPeriod,
} from "@/lib/changelog/changelogDigest";
import { getPublicAppBaseUrl } from "@/lib/publicAppUrl";
import { verifyIncomingN8nWebhookSecret } from "@/lib/n8nPost";

export async function GET(request: NextRequest) {
  const secret = request.headers.get("x-webhook-secret");
  if (!verifyIncomingN8nWebhookSecret(secret)) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const { searchParams } = request.nextUrl;
  const periodParam = searchParams.get("period");
  const period: ChangelogDigestPeriod | null =
    periodParam === "week" || periodParam === "month" ? periodParam : null;

  const range = resolveChangelogDigestRange({
    period,
    from: searchParams.get("from"),
    to: searchParams.get("to"),
  });

  if ("error" in range) {
    return NextResponse.json({ error: range.error }, { status: 400 });
  }

  const digest = buildChangelogDigest({
    range,
    appBaseUrl: getPublicAppBaseUrl(),
  });

  return NextResponse.json({
    success: true,
  ...digest,
  });
}