import { getClientEvent } from '@/lib/espace';
import { siteOrigin } from '@/lib/site';
import { guestsCsvResponse } from '@/lib/export';

export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const event = await getClientEvent(token);
  if (!event) return new Response('Lien invalide', { status: 404 });
  return guestsCsvResponse(event, siteOrigin(req));
}
