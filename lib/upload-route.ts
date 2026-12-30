import { NextResponse } from 'next/server';
import { confirmUpload, prepareUpload, saveAudio, saveImage } from './storage';

/**
 * Réponse commune des routes d'envoi de fichier :
 *  - JSON { action: 'prepare' } : autorisation d'envoi direct vers le stockage
 *  - JSON { action: 'confirm' } : vérifie le fichier déposé et rend son adresse
 *  - multipart « file » : envoi par le site (en local, sans Supabase)
 */
export async function handleUpload(req: Request, folder: string): Promise<Response> {
  try {
    if (req.headers.get('content-type')?.includes('application/json')) {
      const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
      if (b?.action === 'prepare') return NextResponse.json(await prepareUpload(b, folder));
      if (b?.action === 'confirm') return NextResponse.json({ url: await confirmUpload(b, folder) });
      return NextResponse.json({ error: 'Demande invalide.' }, { status: 400 });
    }
    const form = await req.formData().catch(() => null);
    const file = form?.get('file');
    if (!(file instanceof File)) return NextResponse.json({ error: 'Aucun fichier.' }, { status: 400 });
    return NextResponse.json({ url: form?.get('kind') === 'audio' ? await saveAudio(file, folder) : await saveImage(file, folder) });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Téléversement impossible.' }, { status: 400 });
  }
}
