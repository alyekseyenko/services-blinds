import { NextResponse } from "next/server";
import { appendCspViolationReport } from "@/lib/security/cspReportStore";

const MAX_BODY_BYTES = 8_192;

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: "Relatório demasiado grande." },
      { status: 413 }
    );
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: "Relatório demasiado grande." },
      { status: 413 }
    );
  }

  let body: unknown;
  try {
    body = JSON.parse(raw) as unknown;
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const entry = appendCspViolationReport(body);
  if (!entry) {
    return NextResponse.json({ error: "Formato de relatório inválido." }, { status: 400 });
  }

  return new NextResponse(null, { status: 204 });
}