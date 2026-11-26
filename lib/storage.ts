import fs from 'node:fs/promises';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { newId } from './tokens';

/**
 * Stockage des images (photos du couple, tenues...).
 *  - Démo : fichiers dans data/uploads, servis par app/uploads/[name]/route.ts
 *  - Production : bucket Supabase Storage public "uploads"
 */
export const MAX_UPLOAD_BYTES = 6 * 1024 * 1024;
const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
export const UPLOAD_DIR = path.join(process.cwd(), 'data', 'uploads');

export function checkImage(file: File): string | null {
  if (!TYPES[file.type]) return 'Format accepté : JPG, PNG ou WebP.';
  if (file.size > MAX_UPLOAD_BYTES) return 'Image trop lourde (6 Mo maximum).';
  return null;
}

export const MAX_AUDIO_BYTES = 15 * 1024 * 1024;
const AUDIO_TYPES: Record<string, string> = { 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'm4a' };

/** Musique de l'invitation : MP3 ou M4A, 15 Mo maximum. */
function audioExt(file: File): string {
  // Certains téléphones n'envoient pas de type : on se rabat sur l'extension
  const byExt = file.name.toLowerCase().endsWith('.mp3') ? 'mp3' : file.name.toLowerCase().endsWith('.m4a') ? 'm4a' : '';
  return AUDIO_TYPES[file.type] ?? byExt;
}

export function checkAudio(file: File): string | null {
  if (!audioExt(file)) return 'Format accepté pour la musique : MP3 ou M4A.';
  if (file.size > MAX_AUDIO_BYTES) return 'Musique trop lourde (15 Mo maximum).';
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

async function saveFile(file: File, name: string, contentType: string): Promise<string> {
  const bytes = Buffer.from(await file.arrayBuffer());

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    const db = createClient(url, key, { auth: { persistSession: false } });
    const { error } = await db.storage.from('uploads').upload(name, bytes, { contentType, upsert: false });
    if (error) throw new Error(`Supabase Storage : ${error.message}`);
    return db.storage.from('uploads').getPublicUrl(name).data.publicUrl;
  }

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), bytes);
  return `/uploads/${name}`;
}
