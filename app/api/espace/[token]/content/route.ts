import { NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { getClientEvent } from '@/lib/espace';
import { applyInvitationForm } from '@/lib/invitation-form';

/**
 * Modification de l'invitation par le client (voir lib/invitation-form.ts).
 * Les prénoms, l'accroche, le mot de fin et le modèle restent gérés par Blessed Invite.
 */
export async function PATCH(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const event = await getClientEvent(token);
  if (!event) return NextResponse.json({ error: 'Lien invalide.' }, { status: 404 });
  if (event.isDemo) return NextResponse.json({ error: 'Espace de démonstration : les modifications de l’invitation ne sont pas enregistrées.' }, { status: 403 });

  const result = applyInvitationForm(event.content, await req.json().catch(() => null), { admin: false });
  if ('error' in result) return NextResponse.json(result, { status: 400 });
  await store.updateEvent(event.id, { content: result.content });
  return NextResponse.json({ ok: true });
}
