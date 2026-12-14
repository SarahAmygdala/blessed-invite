import { NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { getClientEvent } from '@/lib/espace';
import { getPlan } from '@/lib/plans';
import type { TableDef } from '@/lib/types';

const MAX_TABLES = 100;

/**
 * Enregistre la liste complète des tables.
 * Chaque table peut porter "previous" (ancien nom) : les invités suivent le renommage.
 * Les invités d'une table supprimée redeviennent "à placer".
 */
export async function PUT(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const event = await getClientEvent(token);
  if (!event) return NextResponse.json({ error: 'Lien invalide.' }, { status: 404 });
  if (event.isDemo) return NextResponse.json({ error: 'Espace de démonstration : essayez librement, mais le plan de table n’est pas enregistré.' }, { status: 403 });
  if (!getPlan(event.plan).tables) return NextResponse.json({ error: 'Le plan de table fait partie de l’offre Premium.' }, { status: 400 });

  const body = await req.json().catch(() => null);
  const input: { name?: unknown; seats?: unknown; previous?: unknown }[] = Array.isArray(body?.tables) ? body.tables : [];
  if (input.length > MAX_TABLES) return NextResponse.json({ error: `${MAX_TABLES} tables maximum.` }, { status: 400 });

  const tables: TableDef[] = [];
  const renames = new Map<string, string>();
  for (const t of input) {
    const name = String(t.name ?? '').trim().slice(0, 60);
    const seats = Math.floor(Number(t.seats));
    if (!name) return NextResponse.json({ error: 'Chaque table doit avoir un nom.' }, { status: 400 });
    if (!(seats >= 1 && seats <= 50)) return NextResponse.json({ error: `« ${name} » : entre 1 et 50 places.` }, { status: 400 });
    if (tables.some((x) => x.name.toLowerCase() === name.toLowerCase())) return NextResponse.json({ error: `Deux tables s’appellent « ${name} ».` }, { status: 400 });
    tables.push({ name, seats });
    if (typeof t.previous === 'string' && t.previous && t.previous !== name) renames.set(t.previous, name);
  }

  // Mise à jour des invités : renommage puis retrait des tables supprimées
  const names = new Set(tables.map((t) => t.name));
  for (const g of await store.listGuests(event.id)) {
    if (!g.table) continue;
    const next = renames.get(g.table) ?? g.table;
    if (!names.has(next)) await store.updateGuest(g.id, { table: undefined });
    else if (next !== g.table) await store.updateGuest(g.id, { table: next });
  }
  await store.updateEvent(event.id, { tables });
  return NextResponse.json({ ok: true });
}
