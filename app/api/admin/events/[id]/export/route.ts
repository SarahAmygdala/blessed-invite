import { store } from '@/lib/store';
import { siteOrigin } from '@/lib/site';
import { guestsCsvResponse } from '@/lib/export';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await store.getEvent(id);
  if (!event) return new Response('Introuvable', { status: 404 });
  return guestsCsvResponse(event, siteOrigin(req));
}
