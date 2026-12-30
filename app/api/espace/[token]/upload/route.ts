import { NextResponse } from 'next/server';
import { getClientEvent } from '@/lib/espace';
import { handleUpload } from '@/lib/upload-route';

/** Téléversement d'une photo (galerie ou dress code) ou d'une musique depuis l'espace client. */
export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const event = await getClientEvent(token);
  if (!event) return NextResponse.json({ error: 'Lien invalide.' }, { status: 404 });
  if (event.isDemo) return NextResponse.json({ error: 'Espace de démonstration : les photos ne sont pas enregistrées.' }, { status: 403 });
  return handleUpload(req, 'client');
}
