import { NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { buildOrder, MAX_DRESS_PHOTOS, MAX_PHOTOS } from '@/lib/orders';
import { checkAudio, checkImage, confirmUpload, MAX_AUDIO_BYTES, MAX_UPLOAD_BYTES, saveAudio, saveImage } from '@/lib/storage';
import { clientIp, tooMany } from '@/lib/rate-limit';
import { orderViewKey } from '@/lib/tokens';

/** Poids maximal d'une commande : toutes les photos + la musique, avec une marge pour le formulaire */
const MAX_ORDER_BYTES = (MAX_PHOTOS + MAX_DRESS_PHOTOS) * MAX_UPLOAD_BYTES + MAX_AUDIO_BYTES + 1024 * 1024;

/**
 * Commande publique depuis /commander.
 * Envoi en multipart : champ "data" (JSON du formulaire) + fichiers "photos" (5 max), "dressPhotos" (2 max)
 * et "music" (1 MP3/M4A facultatif).
 * En ligne, les fichiers sont déjà dans le stockage : "data.files" donne leurs références (voir ./fichiers).
 */
export async function POST(req: Request) {
  // Contre les envois en rafale (robots) : 5 commandes par heure et par adresse, 60 par heure au total
  if (tooMany(`order:${clientIp(req)}`, 5, 3600_000) || tooMany('order:all', 60, 3600_000)) {
    return NextResponse.json({ error: 'Trop de commandes envoyées : réessayez dans une heure ou écrivez-nous sur WhatsApp.' }, { status: 429 });
  }
  // Envoi trop lourd : refusé avant même de le lire
  if (Number(req.headers.get('content-length') ?? 0) > MAX_ORDER_BYTES) {
    return NextResponse.json({ error: 'Fichiers trop lourds : 6 Mo par photo et 15 Mo pour la musique.' }, { status: 413 });
  }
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

  const sent = (body.files && typeof body.files === 'object' ? body.files : {}) as Record<string, unknown>;
  const refs = (v: unknown, max: number) => (Array.isArray(v) ? v.slice(0, max) : []);

  // Les fichiers ne sont enregistrés qu'une fois le formulaire validé.
  // (le contenu réel de chaque fichier est vérifié à l'enregistrement : un faux fichier est refusé)
  try {
    order.photos = await Promise.all([
      ...photos.map((f) => saveImage(f, 'photo')),
      ...refs(sent.photos, MAX_PHOTOS - photos.length).map((r) => confirmUpload(r, 'commande', 'image')),
    ]);
    order.dressCodePhotos = await Promise.all([
      ...dressPhotos.map((f) => saveImage(f, 'tenue')),
      ...refs(sent.dressPhotos, MAX_DRESS_PHOTOS - dressPhotos.length).map((r) => confirmUpload(r, 'commande', 'image')),
    ]);
    if (musicFile) order.musicUrl = await saveAudio(musicFile, 'musique');
    else if (sent.music) order.musicUrl = await confirmUpload(sent.music, 'commande', 'audio');
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Fichier refusé.' }, { status: 400 });
  }

  await store.createOrder(order);
  // k : clé de la page de remerciement (elle affiche le détail de la commande)
  return NextResponse.json({ ref: order.ref, k: orderViewKey(order.ref) });
}
