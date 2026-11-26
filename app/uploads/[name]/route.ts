import fs from 'node:fs/promises';
import path from 'node:path';
import { UPLOAD_DIR } from '@/lib/storage';

const MIME: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', mp3: 'audio/mpeg', m4a: 'audio/mp4' };

/** Sert les images et musiques enregistrées en mode démo (data/uploads). */
export async function GET(req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  // Nom strict : pas de "../" possible
  if (!/^[a-z]+-[0-9a-f-]{36}\.(jpg|png|webp|mp3|m4a)$/.test(name)) return new Response('Introuvable', { status: 404 });
  let data: Buffer;
  try {
    data = await fs.readFile(path.join(UPLOAD_DIR, name));
  } catch {
    return new Response('Introuvable', { status: 404 });
  }
  const headers: Record<string, string> = {
    'Content-Type': MIME[name.split('.').pop()!],
    'Cache-Control': 'public, max-age=31536000, immutable',
    'Accept-Ranges': 'bytes',
  };

  // Lecture partielle (nécessaire pour l'audio sur iPhone)
  const range = req.headers.get('range')?.match(/^bytes=(\d*)-(\d*)$/);
  if (range) {
    const size = data.length;
    let start = range[1] ? Number(range[1]) : size - Number(range[2]);
    let end = range[1] && range[2] ? Number(range[2]) : size - 1;
    start = Math.max(0, start);
    end = Math.min(end, size - 1);
    if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    return new Response(new Uint8Array(data.subarray(start, end + 1)), {
      status: 206,
      headers: { ...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1) },
    });
  }
  return new Response(new Uint8Array(data), { headers: { ...headers, 'Content-Length': String(data.length) } });
}
