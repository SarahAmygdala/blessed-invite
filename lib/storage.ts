import fs from 'node:fs/promises';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { checkUploadTicket, newId, uploadTicket } from './tokens';

/**
 * Stockage des images (photos du couple, tenues...).
 *  - Démo : fichiers dans data/uploads, servis par app/uploads/[name]/route.ts
 *  - Production : bucket Supabase Storage public "uploads" ; le navigateur y envoie le fichier directement
 *    (prepareUpload puis confirmUpload), car Vercel refuse les requêtes de plus de 4,5 Mo
 */
export const MAX_UPLOAD_BYTES = 6 * 1024 * 1024;
const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
export const UPLOAD_DIR = path.join(process.cwd(), 'data', 'uploads');

/** Ce qu'on sait d'un fichier avant de le recevoir */
type FileInfo = Pick<File, 'name' | 'type' | 'size'>;

export function checkImage(file: FileInfo): string | null {
  if (!TYPES[file.type]) return 'Format accepté : JPG, PNG ou WebP.';
  if (file.size > MAX_UPLOAD_BYTES) return 'Image trop lourde (6 Mo maximum).';
  return null;
}

export const MAX_AUDIO_BYTES = 15 * 1024 * 1024;
const AUDIO_TYPES: Record<string, string> = { 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'm4a' };

/** Musique de l'invitation : MP3 ou M4A, 15 Mo maximum. */
function audioExt(file: FileInfo): string {
  // Certains téléphones n'envoient pas de type : on se rabat sur l'extension
  const byExt = file.name.toLowerCase().endsWith('.mp3') ? 'mp3' : file.name.toLowerCase().endsWith('.m4a') ? 'm4a' : '';
  return AUDIO_TYPES[file.type] ?? byExt;
}

export function checkAudio(file: FileInfo): string | null {
  if (!audioExt(file)) return 'Format accepté pour la musique : MP3 ou M4A.';
  if (file.size > MAX_AUDIO_BYTES) return 'Musique trop lourde (15 Mo maximum).';
  return null;
}

/**
 * Vérifie le contenu réel du fichier (ses premiers octets), pas seulement le type annoncé par le navigateur :
 * un fichier quelconque renommé en .png ou annoncé « image/png » est refusé.
 */
function realType(b: Buffer): 'jpg' | 'png' | 'webp' | 'mp3' | 'm4a' | null {
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  if (b.toString('latin1', 0, 3) === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0)) return 'mp3';
  if (b.toString('latin1', 4, 8) === 'ftyp') return 'm4a';
  return null;
}

export async function saveAudio(file: File, folder: string): Promise<string> {
  const err = checkAudio(file);
  if (err) throw new Error(err);
  const ext = audioExt(file);
  return saveFile(file, `${folder}-${newId()}.${ext}`, ext === 'mp3' ? 'audio/mpeg' : 'audio/mp4');
}

export async function saveImage(file: File, folder: string): Promise<string> {
  const err = checkImage(file);
  if (err) throw new Error(err);
  return saveFile(file, `${folder}-${newId()}.${TYPES[file.type]}`, file.type);
}

/** Refuse un fichier dont le contenu ne correspond pas à l'extension */
function assertContent(bytes: Buffer, name: string) {
  const ext = name.split('.').pop();
  const real = realType(bytes);
  // Une image doit être l'image annoncée ; une musique doit être un MP3 ou un M4A
  const audio = ext === 'mp3' || ext === 'm4a';
  if (!real || (audio ? real !== 'mp3' && real !== 'm4a' : real !== ext)) {
    throw new Error(audio ? 'Ce fichier n’est pas une musique MP3 ou M4A valide.' : 'Ce fichier n’est pas une image JPG, PNG ou WebP valide.');
  }
}

/** Dossier "uploads" de Supabase, ou null en mode démo */
function bucket() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? createClient(url, key, { auth: { persistSession: false } }).storage.from('uploads') : null;
}

/** Donne au navigateur le droit d'envoyer UN fichier dans le stockage. Mode démo : le fichier passera par le site. */
export async function prepareUpload(b: Record<string, unknown>, folder: string) {
  const info: FileInfo = { name: String(b.name ?? ''), type: String(b.type ?? ''), size: Number(b.size) || 0 };
  const audio = b.kind === 'audio';
  const err = info.size <= 0 ? 'Fichier vide.' : audio ? checkAudio(info) : checkImage(info);
  if (err) throw new Error(err);
  const store = bucket();
  if (!store) return { mode: 'form' };
  const ext = audio ? audioExt(info) : TYPES[info.type];
  const file = `${folder}-${newId()}.${ext}`;
  const { data, error } = await store.createSignedUploadUrl(file);
  if (error) throw new Error(`Supabase Storage : ${error.message}`);
  const contentType = audio ? (ext === 'mp3' ? 'audio/mpeg' : 'audio/mp4') : info.type;
  return { mode: 'direct', url: data.signedUrl, path: file, contentType, ticket: uploadTicket(folder, file) };
}

/** Vérifie le poids et le contenu réel d'un fichier déposé par le navigateur ; un fichier refusé est supprimé. */
export async function confirmUpload(ref: unknown, folder: string, kind?: 'image' | 'audio'): Promise<string> {
  const { path: file, ticket } = (ref ?? {}) as Record<string, unknown>;
  const store = bucket();
  if (!store || typeof file !== 'string' || typeof ticket !== 'string' || !checkUploadTicket(folder, file, ticket)) {
    throw new Error('Envoi du fichier expiré : choisissez-le à nouveau.');
  }
  const audio = /\.(mp3|m4a)$/.test(file);
  if (kind && audio !== (kind === 'audio')) throw new Error('Fichier refusé.');
  const publicUrl = store.getPublicUrl(file).data.publicUrl;
  // Seuls les premiers octets sont lus : ils suffisent pour reconnaître le format
  const res = await fetch(publicUrl, { headers: { range: 'bytes=0-63' }, cache: 'no-store' });
  if (!res.ok) throw new Error('Fichier introuvable : envoyez-le à nouveau.');
  const size = Number(res.headers.get('content-range')?.split('/')[1] ?? res.headers.get('content-length'));
  try {
    if (!(size > 0) || size > (audio ? MAX_AUDIO_BYTES : MAX_UPLOAD_BYTES)) throw new Error(audio ? 'Musique trop lourde (15 Mo maximum).' : 'Image trop lourde (6 Mo maximum).');
    assertContent(Buffer.from(await res.arrayBuffer()), file);
  } catch (e) {
    await store.remove([file]).catch(() => {});
    throw e;
  }
  return publicUrl;
}

async function saveFile(file: File, name: string, contentType: string): Promise<string> {
  const bytes = Buffer.from(await file.arrayBuffer());
  assertContent(bytes, name);

  const store = bucket();
  if (store) {
    const { error } = await store.upload(name, bytes, { contentType, upsert: false });
    if (error) throw new Error(`Supabase Storage : ${error.message}`);
    return store.getPublicUrl(name).data.publicUrl;
  }

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), bytes);
  return `/uploads/${name}`;
}
