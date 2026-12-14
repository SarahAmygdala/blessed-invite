import { NextResponse } from 'next/server';
import { getClientEvent } from '@/lib/espace';
import { addGuests } from '@/lib/guests';

/** Ajout d'invités par le client : une ligne par invitation "Nom ; places ; table". */
export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const event = await getClientEvent(token);
  if (!event) return NextResponse.json({ error: 'Lien invalide.' }, { status: 404 });
  if (event.isDemo) return NextResponse.json({ error: 'Espace de démonstration : essayez librement, mais les invités ne sont pas enregistrés.' }, { status: 403 });

  const body = await req.json().catch(() => null);
  const { added, error } = await addGuests(event, String(body?.text ?? ''));
  if (error) return NextResponse.json({ error }, { status: 400 });
  return NextResponse.json({ added: added.length });
}
