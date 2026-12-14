import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { store } from '@/lib/store';
import LivePreview from './LivePreview';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Aperçu', robots: { index: false } };

/**
 * Aperçu en direct pour la page Commander : une démo du catalogue, dans laquelle
 * le formulaire envoie (postMessage) ce que le client tape. Seules les démos sont servies.
 */
export default async function LivePreviewPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await store.getEventBySlug(slug);
  if (!event?.isDemo) notFound();
  return <LivePreview event={event} />;
}
