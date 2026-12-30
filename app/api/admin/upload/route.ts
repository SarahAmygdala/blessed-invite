import { handleUpload } from '@/lib/upload-route';

/** Téléversement depuis l'admin (photos ou musique reçues du client sur WhatsApp, etc.). Protégé par middleware.ts. */
export async function POST(req: Request) {
  return handleUpload(req, 'admin');
}
