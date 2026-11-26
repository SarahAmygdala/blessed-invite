import { store } from '@/lib/store';
import { getPlan } from '@/lib/plans';
import { eventTitle } from '@/lib/format';
import Scanner from '@/components/Scanner';

export const dynamic = 'force-dynamic';

export default async function ScanPage({ searchParams }: { searchParams: Promise<{ event?: string }> }) {
  const { event } = await searchParams;
  const events = (await store.listEvents())
    .filter((e) => getPlan(e.plan).qrTicket)
    .map((e) => ({ id: e.id, title: eventTitle(e.content.hosts) }));

  return <Scanner events={events} initialEventId={event ?? events[0]?.id ?? ''} />;
}
