import { NextRequest, NextResponse } from "next/server";
import { fetchAdminAgendaFeed } from "@/lib/crm/agendaFeed";
import { invalidateAdminCrmCache } from "@/lib/crmCache";
import { CRMError } from "@/lib/crm/errors";
import { CircuitBreakerOpenException } from "@/lib/crm/circuitBreaker";
import { isAdminRole } from "@/lib/auth/session";
import { getAppSession } from "@/lib/auth/session.server";
import { apiRouteErrorMessage } from "@/lib/server/apiRouteError";

export async function GET(request: NextRequest) {
  try {
    const auth = await getAppSession();
    if (!auth) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    if (!isAdminRole(auth.user.role!)) {
      return NextResponse.json({ error: "Acesso não autorizado." }, { status: 403 });
    }

    const fresh = request.nextUrl.searchParams.get("fresh") === "1";
    if (fresh) {
      await invalidateAdminCrmCache();
    }

    const feed = await fetchAdminAgendaFeed(fresh ? { fresh: true } : undefined);
    return NextResponse.json(feed);
  } catch (error) {
    console.error("Error in agenda feed API:", error);
    if (error instanceof CircuitBreakerOpenException) {
      return NextResponse.json(
        { error: "O CRM está temporariamente indisponível. Tente novamente em instantes." },
        { status: 503 }
      );
    }
    if (error instanceof CRMError) {
      return NextResponse.json(
        { error: "Não foi possível obter a agenda no Twenty CRM." },
        { status: 502 }
      );
    }
    return NextResponse.json(
      { error: apiRouteErrorMessage(error, "Não foi possível carregar a agenda.") },
      { status: 500 }
    );
  }
}
