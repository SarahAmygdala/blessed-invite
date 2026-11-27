'use client';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Guest } from '@/lib/types';
import { Busy, Modal, useFeedback } from '@/components/ui/feedback';
import Pagination from '@/components/ui/Pagination';
import { paginate } from '@/lib/paginate';

interface Props {
  eventId: string;
  slug: string;
  title: string;
  guests: Guest[];
  showTables: boolean;
  showTickets: boolean;
  remaining: number;
}

const STATUS_LABEL = { yes: 'Présent', no: 'Absent', pending: 'En attente' } as const;
const PAGE = 25;

export default function GuestManager({ eventId, slug, title, guests, showTables, showTickets, remaining }: Props) {
  const router = useRouter();
  const { toast, confirm } = useFeedback();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [adding, setAdding] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'yes' | 'no' | 'pending'>('all');
  const [page, setPage] = useState(1);
  const [removing, setRemoving] = useState<string | null>(null);

  // L'adresse du site n'est connue que dans le navigateur : on la lit après le premier rendu.
  const [origin, setOrigin] = useState('');
  useEffect(() => setOrigin(window.location.origin), []);
  const linkFor = (g: Guest) => `${origin}/e/${slug}?g=${g.token}`;

  const visible = useMemo(
    () =>
      guests.filter(
        (g) =>
          (filter === 'all' || g.status === filter) &&
          (!query || g.name.toLowerCase().includes(query.toLowerCase()) || (g.table ?? '').toLowerCase().includes(query.toLowerCase())),
      ),
    [guests, filter, query],
  );
  // Nouveau filtre ou recherche : retour à la page 1
  useEffect(() => setPage(1), [filter, query]);
  const paged = paginate(visible, page, PAGE);
  const lines = text.split(/\r?\n/).filter((l) => l.trim()).length;

  async function call(url: string, init: RequestInit) {
    const res = await fetch(url, init).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : { error: 'Pas de connexion.' };
    return { ok: !!res?.ok, data };
  }

  async function addGuests() {
    setBusy(true);
    const { ok, data } = await call(`/api/admin/events/${eventId}/guests`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) });
    setBusy(false);
    if (!ok) return toast(data.error || 'Ajout impossible', 'error');
    setText('');
    setAdding(false);
    toast(`${data.added} invitation(s) ajoutée(s)`);
    router.refresh();
  }

  async function patch(g: Guest, body: Partial<Guest>) {
    const { ok, data } = await call(`/api/admin/guests/${g.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!ok) return toast(data.error || 'Modification impossible', 'error');
    toast(body.table !== undefined ? (body.table ? `${g.name} → ${body.table}` : `${g.name} n’a plus de table`) : 'Modifié');
    router.refresh();
  }

  async function remove(g: Guest) {
    const yes = await confirm({ title: `Supprimer l’invitation de ${g.name} ?`, message: 'Son lien ne fonctionnera plus. Action définitive.', confirmLabel: 'Supprimer', danger: true });
    if (!yes) return;
    setRemoving(g.id);
    const { ok, data } = await call(`/api/admin/guests/${g.id}`, { method: 'DELETE' });
    setRemoving(null);
    if (!ok) return toast(data.error || 'Suppression impossible', 'error');
    toast(`${g.name} supprimé`);
    router.refresh();
  }

  async function copy(g: Guest) {
    try {
      await navigator.clipboard.writeText(linkFor(g));
      toast(`Lien de ${g.name} copié`);
    } catch {
      toast('Copie impossible', 'error');
    }
  }

  function whatsapp(g: Guest) {
    const message = `Bonjour ${g.name},\n\nVous êtes invité(e) : ${title}.\nVoici votre invitation personnelle :\n${linkFor(g)}`;
    return `https://wa.me/?text=${encodeURIComponent(message)}`;
  }

  return (
    <>
      <div className="toolbar adm-guest-toolbar" id="adm-guests">
        <input className="input" type="search" placeholder="Rechercher un nom ou une table" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Rechercher" />
        <select className="select" style={{ width: 'auto' }} value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} aria-label="Filtrer">
          <option value="all">Tous ({guests.length})</option>
          <option value="yes">Présents</option>
          <option value="no">Absents</option>
          <option value="pending">En attente</option>
        </select>
        <a className="btn" href={`/api/admin/events/${eventId}/export`} download onClick={() => toast('Téléchargement du fichier Excel…', 'info')}>
          Excel
        </a>
        <button className="btn btn-gold" onClick={() => setAdding(true)} disabled={remaining <= 0}>
          + Ajouter des invités
        </button>
      </div>

      <div className="table-wrap adm-cards-mobile">
        {visible.length === 0 ? (
          <div className="empty">
            {guests.length === 0 ? (
              <>
                Aucun invité pour l’instant.{' '}
                <button className="btn btn-sm btn-gold" onClick={() => setAdding(true)}>
                  Ajouter des invités
                </button>
              </>
            ) : (
              'Aucun invité ne correspond.'
            )}
          </div>
        ) : (
          <table className="guests">
            <thead>
              <tr>
                <th>Invité</th>
                <th>Places</th>
                <th>Réponse</th>
                {showTables && <th>Table</th>}
                <th>Message</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paged.items.map((g) => (
                <tr key={g.id} className={removing === g.id ? 'is-removing' : ''}>
                  <td data-label="Invité">
                    <div className="guest-name">{g.name}</div>
                    <div className="guest-sub">
                      {g.token} · {g.openedAt ? 'a ouvert' : 'pas encore ouvert'}
                    </div>
                  </td>
                  <td data-label="Places">{g.status === 'yes' ? `${g.seatsConfirmed} / ${g.maxSeats}` : g.maxSeats}</td>
                  <td data-label="Réponse">
                    <span className={`badge badge-${g.status}`}>{STATUS_LABEL[g.status]}</span> {g.checkedInAt && <span className="badge badge-in">Entré</span>}
                  </td>
                  {showTables && (
                    <td data-label="Table">
                      <input
                        className="input input-sm"
                        style={{ minWidth: 120 }}
                        defaultValue={g.table ?? ''}
                        placeholder="—"
                        aria-label={`Table de ${g.name}`}
                        onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
                        onBlur={(e) => e.target.value !== (g.table ?? '') && patch(g, { table: e.target.value })}
                      />
                    </td>
                  )}
                  <td data-label="Message" className="guest-sub adm-msg-cell">
                    {g.message || '—'}
                  </td>
                  <td data-label="Actions">
                    <div className="row-actions">
                      <button className="btn btn-sm" onClick={() => copy(g)}>
                        Lien
                      </button>
                      <a className="btn btn-sm" href={whatsapp(g)} target="_blank" rel="noreferrer">
                        WhatsApp
                      </a>
                      {showTickets && g.status === 'yes' && (
                        <a className="btn btn-sm" href={`/billet/${g.token}`} target="_blank">
                          Billet
                        </a>
                      )}
                      <button className="btn btn-sm btn-danger" onClick={() => remove(g)} disabled={removing === g.id} aria-busy={removing === g.id}>
                        <Busy busy={removing === g.id}>Suppr.</Busy>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Pagination {...paged} noun="invitations" onPage={setPage} anchor="adm-guests" />

      <Modal
        open={adding}
        onClose={() => setAdding(false)}
        title="Ajouter des invités"
        footer={
          <>
            <button className="ui-btn ui-btn-ghost" onClick={() => setAdding(false)}>
              Annuler
            </button>
            <button className="ui-btn ui-btn-primary" onClick={addGuests} disabled={busy || !lines} aria-busy={busy}>
              <Busy busy={busy} busyText="Ajout…">
                Ajouter {lines || ''} invitation{lines > 1 ? 's' : ''}
              </Busy>
            </button>
          </>
        }
      >
        <textarea
          className="textarea"
          rows={7}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={showTables ? 'Famille Rakoto ; 4 ; Table 1\nAndry & Fara ; 2\nHery' : 'Famille Rakoto ; 4\nAndry & Fara ; 2\nHery'}
          aria-label="Liste des invités"
        />
        <p className="hint" style={{ margin: 0 }}>
          Une invitation par ligne : nom ; nombre de places{showTables ? ' ; table' : ''}. Collez directement depuis Excel ou Google Sheets. Reste : {remaining}.
        </p>
      </Modal>
    </>
  );
}
