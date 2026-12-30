/**
 * Envoi d'un fichier depuis le navigateur.
 * En ligne, le fichier part directement vers le stockage Supabase : l'hébergeur du site (Vercel) refuse
 * les envois de plus de 4,5 Mo, une musique n'y passerait pas. En local, il passe par le site.
 */
export type UploadKind = 'image' | 'audio';
/** Fichier déjà déposé dans le stockage, en attente de vérification par le site */
export interface UploadRef {
  path: string;
  ticket: string;
}

const OFFLINE = 'Pas de connexion : fichier non envoyé.';

async function post(endpoint: string, body: BodyInit | object): Promise<Record<string, string>> {
  const form = body instanceof FormData;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: form ? undefined : { 'content-type': 'application/json' },
    body: form ? body : JSON.stringify(body),
  }).catch(() => null);
  if (!res) throw new Error(OFFLINE);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Envoi impossible (fichier trop lourd ?).');
  return data;
}

/** Dépose le fichier dans le stockage. null : pas de stockage en ligne, le fichier doit passer par le site. */
export async function uploadDirect(endpoint: string, file: File, kind: UploadKind): Promise<UploadRef | null> {
  const p = await post(endpoint, { action: 'prepare', kind, name: file.name, type: file.type, size: file.size });
  if (p.mode !== 'direct') return null;
  const res = await fetch(p.url, { method: 'PUT', headers: { 'content-type': p.contentType, 'cache-control': 'max-age=31536000' }, body: file }).catch(() => null);
  if (!res) throw new Error(OFFLINE);
  if (!res.ok) throw new Error(`${file.name} : envoi impossible, réessayez.`);
  return { path: p.path, ticket: p.ticket };
}

/** Envoie le fichier et rend son adresse définitive (espace client et admin). */
export async function uploadFile(endpoint: string, file: File, kind: UploadKind): Promise<string> {
  const ref = await uploadDirect(endpoint, file, kind);
  if (ref) return (await post(endpoint, { action: 'confirm', ...ref })).url;
  const body = new FormData();
  body.append('kind', kind);
  body.append('file', file);
  return (await post(endpoint, body)).url;
}
