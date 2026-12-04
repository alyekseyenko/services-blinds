import { NextRequest, NextResponse } from 'next/server';
import { isAdminRole } from '@/lib/auth/session';
import { getAppSession } from '@/lib/auth/session.server';
import { apiRouteErrorMessage } from '@/lib/server/apiRouteError';
import { runOpportunityMaintenance } from '@/lib/crm/opportunityMaintenance';
import { runMaintenanceThrottled } from '@/lib/server/maintenanceThrottle';

export async function POST(request: NextRequest) {
  try {
    const auth = await getAppSession();
    if (!auth || !isAdminRole(auth.user.role!)) {
      return NextResponse.json({ error: 'Acesso não autorizado.' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const forceRegeocode = searchParams.get('regeocode');

    const scope = searchParams.get("scope");
    const lane = scope === "missing" ? "missing" : "full";

    const throttled = await runMaintenanceThrottled(
      () => runOpportunityMaintenance(forceRegeocode),
      lane
    );
    if (throttled.skipped) {
      return NextResponse.json({
        success: true,
        skipped: true,
        reason: throttled.reason,
      });
    }

    const result = throttled.data;
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error('Error in opportunities maintenance:', error);
    return NextResponse.json(
      { success: false, error: apiRouteErrorMessage(error, 'Não foi possível atualizar manutenção.') },
      { status: 500 }
    );
  }
}
