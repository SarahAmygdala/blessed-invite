import type { Guest, TableDef } from '@/lib/types';

/** Places occupées par un invité : confirmées s'il a répondu oui, sinon places prévues. Les absents ne comptent pas. */
export const seatsTaken = (g: Pick<Guest, 'status' | 'seatsConfirmed' | 'maxSeats'>) =>
  g.status === 'no' ? 0 : g.status === 'yes' ? g.seatsConfirmed : g.maxSeats;

/** Places occupées à une table, en ignorant éventuellement un invité (celui qu'on modifie). */
export function seatsUsed(guests: Guest[], table: string, exceptId?: string) {
  return guests.filter((g) => g.table === table && g.id !== exceptId).reduce((s, g) => s + seatsTaken(g), 0);
}

export interface TableUsage extends TableDef {
  used: number;
}

export function tableUsage(tables: TableDef[], guests: Guest[]): TableUsage[] {
  return tables.map((t) => ({ ...t, used: seatsUsed(guests, t.name) }));
}

/** Message d'erreur quand un groupe ne rentre pas à une table, sinon null. */
export function tableFullError(table: string, free: number, need: number) {
  if (need <= free) return null;
  return free <= 0
    ? `« ${table} » est complète. Choisissez une autre table ou ajoutez des places dans le plan de table.`
    : `« ${table} » n’a plus que ${free} place${free > 1 ? 's' : ''} libre${free > 1 ? 's' : ''} pour ${need} personne${need > 1 ? 's' : ''}. Choisissez une autre table ou ajoutez des places dans le plan de table.`;
}
