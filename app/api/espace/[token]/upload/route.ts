import { NextResponse } from 'next/server';
import { saveAudio, saveImage } from '@/lib/storage';
import { getClientEvent } from '@/lib/espace';

/** Téléversement d'une photo (galerie ou dress code) depuis l'espace client. */
export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const event = await getClientEvent(token);
  if (!event) return NextResponse.json({ error: 'Lien invalide.' }, { status: 404 });
  if (event.isDemo) return NextResponse.json({ error: 'Espace de démonstration : les photos ne sont pas enregistrées.' }, { status: 403 });

  const form = await req.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) return NextResponse.json({ error: 'Aucun fichier.' }, { status: 400 });
  try {
    const url = form?.get('kind') === 'audio' ? await saveAudio(file, 'client') : await saveImage(file, 'client');
    return NextResponse.json({ url });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Téléversement impossible.' }, { status: 400 });
  }
}
