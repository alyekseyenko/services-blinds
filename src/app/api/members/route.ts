import { NextResponse } from 'next/server';
import { fetchWorkspaceMembers } from '@/lib/crm/members';
import { isAdminRole } from '@/lib/auth/session';
import { getAppSession } from '@/lib/auth/session.server';
import { apiRouteErrorMessage } from '@/lib/server/apiRouteError';

export async function GET() {
  try {
    const auth = await getAppSession();
    if (!auth) {
      return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });
    }

    if (!isAdminRole(auth.user.role!)) {
      return NextResponse.json({ error: 'Acesso não autorizado.' }, { status: 403 });
    }

    const members = await fetchWorkspaceMembers();
    return NextResponse.json(members);
  } catch (error: unknown) {
    console.error('Error in members API bridge:', error);
    return NextResponse.json(
      { error: apiRouteErrorMessage(error, 'Não foi possível carregar membros.') },
      { status: 500 }
    );
  }
}
