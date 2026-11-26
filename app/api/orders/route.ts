import { NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { buildOrder, MAX_DRESS_PHOTOS, MAX_PHOTOS } from '@/lib/orders';
import { checkAudio, checkImage, saveAudio, saveImage } from '@/lib/storage';

/**
 * Commande publique depuis /commander.
 * Envoi en multipart : champ "data" (JSON du formulaire) + fichiers "photos" (5 max), "dressPhotos" (2 max)
 * et "music" (1 MP3/M4A facultatif).
 */
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  let body: Record<string, unknown> | null = null;
  try {
    body = JSON.parse(String(form?.get('data') ?? ''));
  } catch {
    body = null;
  }
  if (!form || !body || typeof body !== 'object') return NextResponse.json({ error: 'Formulaire invalide.' }, { status: 400 });

  // Champ piège invisible : les robots le remplissent, les humains non.
  if (body.website) return NextResponse.json({ ref: 'BI-OK' });

  const { order, error } = buildOrder(body);
  if (!order) return NextResponse.json({ error }, { status: 400 });

  const photos = form.getAll('photos').filter((f): f is File => f instanceof File && f.size > 0);
  const dressPhotos = form.getAll('dressPhotos').filter((f): f is File => f instanceof File && f.size > 0);
  if (photos.length > MAX_PHOTOS) return NextResponse.json({ error: `${MAX_PHOTOS} photos maximum.` }, { status: 400 });
  if (dressPhotos.length > MAX_DRESS_PHOTOS) return NextResponse.json({ error: `${MAX_DRESS_PHOTOS} photos de tenue maximum.` }, { status: 400 });
  for (const f of [...photos, ...dressPhotos]) {
    const err = checkImage(f);
    if (err) return NextResponse.json({ error: `${f.name} : ${err}` }, { status: 400 });
  }
  const music = form.get('music');
  const musicFile = music instanceof File && music.size > 0 ? music : null;
  if (musicFile) {
    const err = checkAudio(musicFile);
    if (err) return NextResponse.json({ error: `${musicFile.name} : ${err}` }, { status: 400 });
  }

  // Les fichiers ne sont enregistrés qu'une fois le formulaire validé.
  order.photos = await Promise.all(photos.map((f) => saveImage(f, 'photo')));
  order.dressCodePhotos = await Promise.all(dressPhotos.map((f) => saveImage(f, 'tenue')));
  if (musicFile) order.musicUrl = await saveAudio(musicFile, 'musique');

  await store.createOrder(order);
  return NextResponse.json({ ref: order.ref });
}
