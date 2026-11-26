import type { Guest, RsvpChange, RsvpStatus } from '@/lib/types';

const LABEL: Record<RsvpStatus, string> = { yes: 'Oui', no: 'Non', pending: 'Sans réponse' };

/** « il y a 3 h », « hier », « le 12 mars » */
export function timeAgo(iso: string, now = Date.now()) {
  const s = Math.max(0, (now - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'à l’instant';
  if (s < 3600) return `il y a ${Math.floor(s / 60)} min`;
  if (s < 86400) return `il y a ${Math.floor(s / 3600)} h`;
  if (s < 172800) return 'hier';
  if (s < 7 * 86400) return `il y a ${Math.floor(s / 86400)} jours`;
  return `le ${new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}`;
}

/** Les changements non vus, prêts pour l'alerte, du plus récent au plus ancien */
export function changeItems(guests: Guest[], hasTables: boolean, now = Date.now()) {
  return guests
    .map((g) => ({ g, c: unseenChange(g) }))
    .filter((x): x is { g: Guest; c: RsvpChange } => !!x.c)
    .sort((a, b) => b.c.at.localeCompare(a.c.at))
    .map(({ g, c }) => ({
      id: g.id,
      name: g.name,
      summary: changeSummary(c),
      impact: tableImpact(c, hasTables),
      when: timeAgo(c.at, now),
      tone: changeTone(c),
      // Pastilles « avant → après » : Oui (3 pers.) → Non
      before: { label: answerLabel(c.from, c.seatsFrom), status: c.from },
      after: { label: answerLabel(c.to, c.seatsTo), status: c.to },
      message: g.message,
    }));
}

/** « Oui (3 pers.) » / « Non » */
export const answerLabel = (s: RsvpStatus, seats: number) => (s === 'yes' ? `Oui (${seats} pers.)` : LABEL[s]);

/** Dernier changement non vu par le client, sinon null */
export const unseenChange = (g: Guest): RsvpChange | null => (g.changes?.length && g.changeSeen === false ? g.changes[g.changes.length - 1] : null);

/** Phrase courte : « ne vient plus », « vient finalement », « passe de 3 à 2 personnes » */
export function changeSummary(c: RsvpChange) {
  if (c.from !== 'no' && c.to === 'no') return 'ne viendra finalement pas';
  if (c.from === 'no' && c.to === 'yes') return `viendra finalement (${c.seatsTo} pers.)`;
  if (c.from === 'yes' && c.to === 'yes') return `passe de ${c.seatsFrom} à ${c.seatsTo} personne${c.seatsTo > 1 ? 's' : ''}`;
  return `a changé sa réponse : ${answerLabel(c.from, c.seatsFrom)} → ${answerLabel(c.to, c.seatsTo)}`;
}

export const changeTone = (c: RsvpChange): 'no' | 'yes' | 'seats' => (c.to === 'no' ? 'no' : c.from === 'yes' ? 'seats' : 'yes');

/** Conséquence sur le plan de table, à afficher sous le changement */
export function tableImpact(c: RsvpChange, hasTables = true) {
  if (!hasTables) return null;
  if (!c.freedTable) return c.from === 'no' && c.to === 'yes' ? 'À placer à une table.' : null;
  const n = c.seatsFrom || c.seatsTo;
  return c.reason === 'full'
    ? `« ${c.freedTable} » n’a plus la place : à replacer à une autre table.`
    : `${n > 0 ? `${n} place${n > 1 ? 's' : ''} libérée${n > 1 ? 's' : ''}` : 'Place libérée'} à « ${c.freedTable} ».`;
}
