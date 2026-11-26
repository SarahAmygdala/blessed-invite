import { NextResponse } from 'next/server';
import { saveAudio, saveImage } from '@/lib/storage';

/** Téléversement d'image depuis l'admin (photos reçues du client sur WhatsApp, etc.). */
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) return NextResponse.json({ error: 'Aucun fichier' }, { status: 400 });
  try {
    const url = form?.get('kind') === 'audio' ? await saveAudio(file, 'admin') : await saveImage(file, 'admin');
    return NextResponse.json({ url });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Erreur' }, { status: 400 });
  }
}
