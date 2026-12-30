import { NextResponse } from 'next/server';
import { clientIp, tooMany } from '@/lib/rate-limit';
import { prepareUpload } from '@/lib/storage';

/**
 * Autorise l'envoi direct d'un fichier de commande vers le stockage.
 * Le fichier est vérifié plus tard, quand la commande arrive (app/api/orders/route.ts).
 */
export async function POST(req: Request) {
  // 8 fichiers par commande au plus ; large marge pour les nouveaux essais
  if (tooMany(`fichier:${clientIp(req)}`, 40, 3600_000) || tooMany('fichier:all', 480, 3600_000)) {
    return NextResponse.json({ error: 'Trop de fichiers envoyés : réessayez dans une heure ou écrivez-nous sur WhatsApp.' }, { status: 429 });
  }
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (b?.action !== 'prepare') return NextResponse.json({ error: 'Demande invalide.' }, { status: 400 });
  try {
    return NextResponse.json(await prepareUpload(b, 'commande'));
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Fichier refusé.' }, { status: 400 });
  }
}
