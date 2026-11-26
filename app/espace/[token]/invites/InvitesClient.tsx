'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Guest } from '@/lib/types';
import { Busy, Modal, useFeedback } from '@/components/ui/feedback';
import { seatsTaken, tableFullError, type TableUsage } from '@/lib/tables';
import { answerLabel } from '@/lib/rsvp-changes';
import SendLocked, { LockIcon } from '../SendLocked';

interface Props {
  token: string;
  slug: string;
  title: string;
  guests: Guest[];
  limit: number;
  /** Tables avec leurs places occupées (offre Premium), sinon null */
  tables: TableUsage[] | null;
  ticket: boolean;
  initialFilter?: string;
  /** Invitation pas encore publiée : envoi et copie des liens bloqués */
  draft?: boolean;
}

const FILTERS = [
  { id: 'tous', label: 'Tous' },
  { id: 'a-envoyer', label: 'Pas encore ouvert' },
  { id: 'attente', label: 'Sans réponse' },
  { id: 'presents', label: 'Présents' },
  { id: 'absents', label: 'Absents' },
  { id: 'modifiees', label: 'Réponses modifiées' },
] as const;
type FilterId = (typeof FILTERS)[number]['id'];

const STATUS: Record<Guest['status'], { label: string; cls: string }> = {
  yes: { label: 'Présent', cls: 'is-yes' },
  no: { label: 'Absent', cls: 'is-no' },
  pending: { label: 'Sans réponse', cls: 'is-pending' },
};

/** Nombre d'invités affichés d'un coup : évite une liste interminable sur téléphone */
const PAGE = 25;

function matches(g: Guest, f: FilterId) {
  if (f === 'a-envoyer') return !g.openedAt;
  if (f === 'attente') return g.status === 'pending';
  if (f === 'presents') return g.status === 'yes';
  if (f === 'absents') return g.status === 'no';
  if (f === 'modifiees') return !!g.changes?.length;
  return true;
}

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const SORTS = [
  { id: 'nom', label: 'Nom (A → Z)' },
  { id: 'recents', label: 'Ajoutés récemment' },
  { id: 'reponses', label: 'Réponses récentes' },
  { id: 'places', label: 'Plus de places' },
] as const;
type SortId = (typeof SORTS)[number]['id'];

const SORTERS: Record<SortId, (a: Guest, b: Guest) => number> = {
  nom: (a, b) => a.name.localeCompare(b.name, 'fr'),
  recents: (a, b) => b.createdAt.localeCompare(a.createdAt),
  reponses: (a, b) => (b.respondedAt ?? '').localeCompare(a.respondedAt ?? '') || a.name.localeCompare(b.name, 'fr'),
  places: (a, b) => b.maxSeats - a.maxSeats || a.name.localeCompare(b.name, 'fr'),
};

/** Valeur spéciale du filtre de table : invités sans table */
const NO_TABLE = '__aucune';

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;

export default function InvitesClient({ token, slug, title, guests, limit, tables, ticket, initialFilter, draft = false }: Props) {
  const router = useRouter();
  const { toast, confirm } = useFeedback();
  const api = `/api/espace/${token}`;
  const [origin, setOrigin] = useState('');
  useEffect(() => setOrigin(window.location.origin), []);

  const [filter, setFilter] = useState<FilterId>(FILTERS.some((f) => f.id === initialFilter) ? (initialFilter as FilterId) : 'tous');
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState(PAGE);
  const [adding, setAdding] = useState(false);
  const [menuFor, setMenuFor] = useState<Guest | null>(null);
  const [editing, setEditing] = useState<Guest | null>(null);
  const [sort, setSort] = useState<SortId>('nom');
  const [tableFilter, setTableFilter] = useState('');

  const remaining = limit - guests.length;
  const counts = useMemo(() => Object.fromEntries(FILTERS.map((f) => [f.id, guests.filter((g) => matches(g, f.id)).length])), [guests]);
  const tableNames = useMemo(() => new Set((tables ?? []).map((t) => t.name)), [tables]);
  const inTable = (g: Guest) => (tableFilter === NO_TABLE ? !g.table || !tableNames.has(g.table) : g.table === tableFilter);
  const visible = useMemo(
    () =>
      guests
        .filter((g) => matches(g, filter) && (!query || norm(g.name).includes(norm(query))) && (!tableFilter || inTable(g)))
        .sort(SORTERS[sort]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [guests, filter, query, sort, tableFilter, tableNames],
  );
  useEffect(() => setShown(PAGE), [filter, query, sort, tableFilter]);

  const seatsInvited = guests.reduce((s, g) => s + g.maxSeats, 0);
  const seatsYes = guests.reduce((s, g) => s + (g.status === 'yes' ? g.seatsConfirmed : 0), 0);
  const noTableCount = tables ? guests.filter((g) => g.status !== 'no' && (!g.table || !tableNames.has(g.table))).length : 0;
  const tableLabel = tableFilter === NO_TABLE ? 'Sans table' : tableFilter;

  const link = (g: Guest) => `${origin}/e/${slug}?g=${g.token}`;
  const waText = (g: Guest) =>
    g.openedAt && g.status === 'pending'
      ? `Bonjour ${g.name}, petit rappel 😊 Nous serions ravis d’avoir votre réponse pour : ${title}.\nVotre invitation :\n${link(g)}`
      : `Bonjour ${g.name},\n\nVous êtes invité(e) : ${title} ✨\nVoici votre invitation personnelle :\n${link(g)}`;
  const waHref = (g: Guest) => `https://wa.me/?text=${encodeURIComponent(waText(g))}`;

  async function call(url: string, init: RequestInit): Promise<{ ok: boolean; data: Record<string, unknown> }> {
    const res = await fetch(url, init).catch(() => null);
    if (!res) return { ok: false, data: { error: 'Pas de connexion internet : réessayez.' } };
    const data = await res.json().catch(() => ({ error: 'Erreur inattendue.' }));
    return { ok: res.ok, data };
  }

  async function add(text: string) {
    const { ok, data } = await call(`${api}/guests`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) });
    if (!ok) {
      toast(String(data.error), 'error');
      return false;
    }
    const n = Number(data.added) || 1;
    toast(n > 1 ? `${n} invités ajoutés` : 'Invité ajouté');
    router.refresh();
    return true;
  }

  async function save(g: Guest, body: object) {
    const { ok, data } = await call(`${api}/guests/${g.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!ok) return toast(String(data.error), 'error'), false;
    toast('Modifications enregistrées');
    router.refresh();
    return true;
  }

  async function remove(g: Guest) {
    const yes = await confirm({
      title: `Supprimer ${g.name} ?`,
      message: 'Son lien d’invitation ne fonctionnera plus. Cette action est définitive.',
      confirmLabel: 'Supprimer',
      danger: true,
    });
    if (!yes) return false;
    const { ok, data } = await call(`${api}/guests/${g.id}`, { method: 'DELETE' });
    if (!ok) return toast(String(data.error), 'error'), false;
    toast(`${g.name} a été supprimé`);
    router.refresh();
    return true;
  }

  async function copy(g: Guest) {
    try {
      await navigator.clipboard.writeText(link(g));
      toast('Lien copié : collez-le dans un message');
    } catch {
      toast('Copie impossible sur cet appareil', 'error');
    }
  }

  return (
    <>
      <section className="cs-pagehead">
        <div>
          <h2>Mes invités</h2>
          <p>
            {guests.length} / {limit} invitations · {plural(seatsInvited, 'personne')} prévue{seatsInvited > 1 ? 's' : ''}
            {seatsYes > 0 && ` · ${seatsYes} confirmée${seatsYes > 1 ? 's' : ''}`}
          </p>
        </div>
        <div className="cs-pagehead-actions">
          <a className="cs-btn cs-btn-outline cs-btn-sm" href={`${api}/export`} download onClick={() => toast('Téléchargement du fichier Excel…', 'info')}>
            Excel
          </a>
          <button type="button" className="cs-btn cs-btn-dark cs-btn-sm cs-hide-mobile" onClick={() => setAdding(true)} disabled={remaining <= 0}>
            + Ajouter
          </button>
        </div>
      </section>
      <span className="cs-bar cs-bar-lg">
        <i style={{ width: `${Math.min(100, (guests.length / limit) * 100)}%` }} />
      </span>
      {remaining <= 0 && <p className="cs-limit">Vous avez utilisé toutes vos invitations. Écrivez-nous sur WhatsApp pour ajouter un pack de +100 ou +200.</p>}
      {draft && <SendLocked text="Votre invitation sera envoyable dès sa publication. En attendant, vous pouvez déjà ajouter vos invités et préparer les tables." />}

      {/* Places libres de chaque table : un toucher filtre la liste sur cette table */}
      {tables && tables.length > 0 && (
        <section className="iv-tables" aria-label="Places libres par table">
          <div className="iv-tables-head">
            <h3>Tables</h3>
            <a href={`/espace/${token}/tables`}>Plan de table →</a>
          </div>
          <div className="iv-tables-row">
            {tables.map((t) => {
              const free = t.seats - t.used;
              const state = free < 0 ? 'is-over' : free === 0 ? 'is-full' : free <= 2 ? 'is-low' : '';
              return (
                <button
                  key={t.name}
                  type="button"
                  className={`iv-table ${state} ${tableFilter === t.name ? 'is-active' : ''}`}
                  onClick={() => setTableFilter((cur) => (cur === t.name ? '' : t.name))}
                  aria-pressed={tableFilter === t.name}
                  title={`${t.name} : ${t.used}/${t.seats} places occupées`}
                >
                  <strong>{t.name}</strong>
                  <span className="iv-table-meter" aria-hidden="true">
                    <i style={{ width: `${Math.min(100, (t.used / Math.max(1, t.seats)) * 100)}%` }} />
                  </span>
                  <small>{free < 0 ? `${-free} en trop` : free === 0 ? 'Complète' : `${plural(free, 'place')} libre${free > 1 ? 's' : ''}`}</small>
                </button>
              );
            })}
            {noTableCount > 0 && (
              <button
                type="button"
                className={`iv-table is-none ${tableFilter === NO_TABLE ? 'is-active' : ''}`}
                onClick={() => setTableFilter((cur) => (cur === NO_TABLE ? '' : NO_TABLE))}
                aria-pressed={tableFilter === NO_TABLE}
              >
                <strong>Sans table</strong>
                <small>{plural(noTableCount, 'invitation')}</small>
              </button>
            )}
          </div>
        </section>
      )}

      {/* Filtres + recherche : restent visibles en haut pendant le défilement */}
      <div className="cs-listbar">
        <div className="cs-filters" role="tablist" aria-label="Filtrer les invités">
          {FILTERS.filter((f) => f.id !== 'modifiees' || counts[f.id] > 0 || filter === f.id).map((f) => (
            <button key={f.id} type="button" role="tab" aria-selected={filter === f.id} className={filter === f.id ? 'is-active' : ''} onClick={() => setFilter(f.id)}>
              {f.label} <span>{counts[f.id]}</span>
            </button>
          ))}
        </div>
        {guests.length > 0 && (
          <div className="iv-tools">
            <input className="cs-input iv-search" type="search" placeholder="Rechercher un invité…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Rechercher un invité" />
            <label className="iv-sort">
              <span className="sr-only">Trier par</span>
              <select className="cs-input" value={sort} onChange={(e) => setSort(e.target.value as SortId)} aria-label="Trier les invités">
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
        {(tableFilter || query) && (
          <p className="iv-active-filter">
            {visible.length} résultat{visible.length > 1 ? 's' : ''}
            {tableFilter && (
              <button type="button" onClick={() => setTableFilter('')} aria-label={`Retirer le filtre ${tableLabel}`}>
                {tableLabel} ✕
              </button>
            )}
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Effacer la recherche">
                « {query} » ✕
              </button>
            )}
          </p>
        )}
      </div>

      {/* Liste */}
      {visible.length === 0 ? (
        <div className="cs-empty-state cs-card">
          <span aria-hidden="true">✉</span>
          <p>{guests.length === 0 ? 'Aucun invité pour l’instant.' : query ? `Aucun invité ne correspond à « ${query} ».` : 'Aucun invité dans cette catégorie.'}</p>
          {guests.length === 0 && remaining > 0 && (
            <button type="button" className="cs-btn cs-btn-dark" onClick={() => setAdding(true)}>
              Ajouter mon premier invité
            </button>
          )}
        </div>
      ) : (
        <>
          <ul className="cs-guests">
            {visible.slice(0, shown).map((g) => (
              <li key={g.id} className="cs-guest">
                <div className="cs-guest-main">
                  <span className={`cs-avatar ${STATUS[g.status].cls}`} aria-hidden="true">
                    {g.name.trim().charAt(0).toUpperCase()}
                  </span>
                  <div className="cs-guest-info">
                    <strong>{g.name}</strong>
                    <small>
                      {g.status === 'yes' ? `${g.seatsConfirmed}/${g.maxSeats} pl.` : `${g.maxSeats} pl.`}
                      {g.table && ` · ${g.table}`}
                      {!g.table && g.changes?.[g.changes.length - 1]?.freedTable && ` · a quitté « ${g.changes[g.changes.length - 1].freedTable} »`}
                      {!g.openedAt && ' · pas ouvert'}
                      {g.checkedInAt && ' · entré ✓'}
                    </small>
                  </div>
                  <span className={`cs-pill ${STATUS[g.status].cls}`}>{STATUS[g.status].label}</span>
                </div>
                {/* Réponse modifiée : une ligne compacte, avant → après */}
                {g.changes?.length
                  ? (() => {
                      const c = g.changes[g.changes.length - 1];
                      return (
                        <div className={`iv-change ${g.changeSeen === false ? 'is-new' : ''}`}>
                          <span className="iv-change-label">
                            <i aria-hidden="true">↻</i> Réponse modifiée
                          </span>
                          <span className="iv-change-values">
                            <span className={`iv-chip is-${c.from} is-old`}>{answerLabel(c.from, c.seatsFrom)}</span>
                            <span className="iv-arrow" aria-hidden="true">
                              →
                            </span>
                            <span className={`iv-chip is-${c.to}`}>{answerLabel(c.to, c.seatsTo)}</span>
                          </span>
                        </div>
                      );
                    })()
                  : null}
                {g.message && (
                  <p className="cs-guest-msg" title={g.message}>
                    « {g.message} »
                  </p>
                )}

                <div className="cs-guest-actions">
                  {draft ? (
                    <span className="cs-btn cs-btn-sm iv-send-locked" aria-disabled="true" title="Envoi possible dès la publication de l’invitation">
                      <LockIcon size={14} />
                      <span>Après publication</span>
                    </span>
                  ) : (
                  <a
                    className={`cs-btn cs-btn-sm ${g.status === 'pending' ? 'cs-btn-wa' : 'cs-btn-outline iv-wa-outline'}`}
                    href={waHref(g)}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => toast(`WhatsApp s’ouvre avec le message pour ${g.name}`, 'info')}
                  >
                    {g.status !== 'pending' && (
                      <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
                        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z" />
                      </svg>
                    )}
                    <span>{g.status === 'pending' ? (g.openedAt ? 'Relancer' : 'Envoyer') : 'WhatsApp'}</span>
                  </a>
                  )}
                  {!draft && (
                    <button type="button" className="cs-btn cs-btn-ghost cs-btn-sm cs-hide-mobile" onClick={() => copy(g)}>
                      Copier le lien
                    </button>
                  )}
                  <button type="button" className="cs-btn cs-btn-ghost cs-btn-sm cs-hide-mobile" onClick={() => setEditing(g)}>
                    Modifier
                  </button>
                  <button type="button" className="cs-more" onClick={() => setMenuFor(g)} aria-label={`Plus d’actions pour ${g.name}`}>
                    ⋯
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {visible.length > shown && (
            <button type="button" className="cs-btn cs-btn-outline cs-more-list" onClick={() => setShown((n) => n + PAGE)}>
              Afficher {Math.min(PAGE, visible.length - shown)} de plus · {visible.length - shown} restant(s)
            </button>
          )}
        </>
      )}

      {/* Bouton flottant d'ajout (téléphone) */}
      {remaining > 0 && (
        <button type="button" className="cs-fab" onClick={() => setAdding(true)} aria-label="Ajouter des invités">
          <span aria-hidden="true">+</span>
        </button>
      )}

      <AddModal open={adding} onClose={() => setAdding(false)} tables={tables} remaining={remaining} onAdd={add} />

      {/* Menu d'actions d'un invité */}
      <Modal open={!!menuFor} onClose={() => setMenuFor(null)} title={menuFor?.name ?? ''} size="sm">
        {menuFor && (
          <div className="cs-sheet-actions">
            {draft ? (
              <div className="cs-sheet-item is-locked" aria-disabled="true">
                <i aria-hidden="true">
                  <LockIcon />
                </i>
                <span>
                  Envoi et copie du lien
                  <small>Possible dès la publication de l’invitation</small>
                </span>
              </div>
            ) : (
              <>
                <a className="cs-sheet-item" href={waHref(menuFor)} target="_blank" rel="noreferrer" onClick={() => setMenuFor(null)}>
                  <i aria-hidden="true">✆</i> {menuFor.status === 'pending' ? (menuFor.openedAt ? 'Relancer sur WhatsApp' : 'Envoyer sur WhatsApp') : 'Écrire sur WhatsApp'}
                </a>
                <button type="button" className="cs-sheet-item" onClick={() => (copy(menuFor), setMenuFor(null))}>
                  <i aria-hidden="true">⧉</i> Copier le lien d’invitation
                </button>
              </>
            )}
            <a className="cs-sheet-item" href={link(menuFor)} target="_blank" rel="noreferrer" onClick={() => setMenuFor(null)}>
              <i aria-hidden="true">↗</i> {draft ? 'Aperçu de son invitation' : 'Voir son invitation'}
            </a>
            {ticket && menuFor.status === 'yes' && (
              <a className="cs-sheet-item" href={`/billet/${menuFor.token}`} target="_blank" rel="noreferrer" onClick={() => setMenuFor(null)}>
                <i aria-hidden="true">▣</i> Voir son billet QR
              </a>
            )}
            <button type="button" className="cs-sheet-item" onClick={() => (setEditing(menuFor), setMenuFor(null))}>
              <i aria-hidden="true">✎</i> Modifier (nom, places{tables ? ', table' : ''})
            </button>
            <button
              type="button"
              className="cs-sheet-item is-danger"
              onClick={async () => {
                const g = menuFor;
                setMenuFor(null);
                await remove(g);
              }}
            >
              <i aria-hidden="true">🗑</i> Supprimer
            </button>
          </div>
        )}
      </Modal>

      {editing && (
        <EditModal
          guest={editing}
          tables={tables}
          onClose={() => setEditing(null)}
          onSave={async (b) => (await save(editing, b)) && setEditing(null)}
          onDelete={async () => (await remove(editing)) && setEditing(null)}
        />
      )}
    </>
  );
}

function Stepper({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="cs-stepper">
      <button type="button" onClick={() => onChange(Math.max(1, value - 1))} aria-label="Une place de moins">
        −
      </button>
      <output>{value}</output>
      <button type="button" onClick={() => onChange(Math.min(20, value + 1))} aria-label="Une place de plus">
        +
      </button>
    </div>
  );
}

/**
 * Choix de la table avec les places libres de chacune. Une table où le groupe ne rentre pas est grisée.
 * `own` : places que l'invité occupe déjà à sa table actuelle (modification), libérées s'il en change.
 */
function TableSelect({
  tables,
  value,
  onChange,
  need,
  current,
  own = 0,
  emptyLabel,
}: {
  tables: TableUsage[];
  value: string;
  onChange: (v: string) => void;
  need: number;
  current?: string;
  own?: number;
  emptyLabel: string;
}) {
  const freeOf = (t: TableUsage) => t.seats - t.used + (t.name === current ? own : 0);
  const picked = tables.find((t) => t.name === value);
  // Comme le serveur : on ne bloque que si l'invité change de table ou prend plus de places
  const error = picked && (picked.name !== current || need > own) ? tableFullError(picked.name, freeOf(picked), need) : null;
  return (
    <label className="cs-field cs-grow">
      <span>Table</span>
      <select className={`cs-input ${error ? 'is-invalid' : ''}`} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error}>
        <option value="">{emptyLabel}</option>
        {tables.map((t) => {
          const free = freeOf(t);
          const blocked = t.name !== current && need > free;
          return (
            <option key={t.name} value={t.name} disabled={blocked}>
              {t.name} · {free <= 0 ? 'complète' : `${free} libre${free > 1 ? 's' : ''}`}
            </option>
          );
        })}
      </select>
      {error ? (
        <small className="iv-field-error" role="alert">
          {error}
        </small>
      ) : picked ? (
        <small className="iv-field-ok">
          {freeOf(picked) - need <= 0
            ? `${picked.name} sera complète avec ce placement`
            : `Il restera ${plural(freeOf(picked) - need, 'place')} à ${picked.name}`}
        </small>
      ) : null}
    </label>
  );
}

function AddModal({ open, onClose, tables, remaining, onAdd }: { open: boolean; onClose: () => void; tables: TableUsage[] | null; remaining: number; onAdd: (text: string) => Promise<boolean> }) {
  const [mode, setMode] = useState<'one' | 'list'>('one');
  const [name, setName] = useState('');
  const [seats, setSeats] = useState(1);
  const [table, setTable] = useState('');
  const [list, setList] = useState('');
  const [busy, setBusy] = useState(false);
  const [again, setAgain] = useState(true);
  const nameRef = useRef<HTMLInputElement>(null);
  const lines = list.split(/\r?\n/).filter((l) => l.trim()).length;
  const pickedTable = tables?.find((t) => t.name === table);
  const tableFull = mode === 'one' && !!pickedTable && seats > pickedTable.seats - pickedTable.used;

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (busy) return;
    if (mode === 'one') {
      if (!name.trim()) return nameRef.current?.focus();
      if (tableFull) return;
      setBusy(true);
      const ok = await onAdd([name.trim().replace(/[;\t]/g, ' '), seats, table].filter((x) => x !== '').join(' ; '));
      setBusy(false);
      if (!ok) return;
      setName('');
      setSeats(1);
      if (again) nameRef.current?.focus();
      else onClose();
    } else {
      if (!lines) return;
      setBusy(true);
      const ok = await onAdd(list);
      setBusy(false);
      if (ok) (setList(''), onClose());
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Ajouter des invités"
      footer={
        <>
          <button type="button" className="ui-btn ui-btn-ghost" onClick={onClose}>
            Fermer
          </button>
          <button type="submit" form="cs-add-form" className="ui-btn ui-btn-primary" disabled={busy || (mode === 'list' && !lines) || tableFull} aria-busy={busy}>
            <Busy busy={busy} busyText="Ajout…">
              {mode === 'one' ? 'Ajouter' : `Ajouter ${lines || ''} invité${lines > 1 ? 's' : ''}`}
            </Busy>
          </button>
        </>
      }
    >
      <div className="cs-segment" role="tablist">
        <button type="button" role="tab" aria-selected={mode === 'one'} className={mode === 'one' ? 'is-active' : ''} onClick={() => setMode('one')}>
          Un par un
        </button>
        <button type="button" role="tab" aria-selected={mode === 'list'} className={mode === 'list' ? 'is-active' : ''} onClick={() => setMode('list')}>
          Coller une liste
        </button>
      </div>
      <form id="cs-add-form" onSubmit={submit} className="cs-modal-form">
        {mode === 'one' ? (
          <>
            <label className="cs-field">
              <span>Nom sur l’invitation</span>
              <input ref={nameRef} className="cs-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex. Famille Rakoto" maxLength={100} autoComplete="off" enterKeyHint="done" />
            </label>
            <div className="cs-modal-row">
              <div className="cs-field">
                <span>Places</span>
                <Stepper value={seats} onChange={setSeats} />
              </div>
              {tables && tables.length > 0 && <TableSelect tables={tables} value={table} onChange={setTable} need={seats} emptyLabel="Plus tard" />}
            </div>
            <label className="cs-check">
              <input type="checkbox" checked={again} onChange={(e) => setAgain(e.target.checked)} /> Rester ouvert pour en ajouter un autre
            </label>
          </>
        ) : (
          <>
            <textarea className="cs-input" rows={6} value={list} onChange={(e) => setList(e.target.value)} placeholder={'Famille Rakoto ; 4\nAndry & Fara ; 2\nHery'} />
            <p className="cs-hint" style={{ margin: 0 }}>
              Une invitation par ligne : <strong>nom ; places</strong>
              {tables ? ' ; table' : ''}. Copiez-collez depuis Excel ou WhatsApp. Il vous reste {remaining} invitation(s).
            </p>
            {tables && tables.some((t) => t.seats > t.used) && (
              <p className="cs-hint iv-free-list">
                Places libres :{' '}
                {tables
                  .filter((t) => t.seats > t.used)
                  .map((t) => `${t.name} (${t.seats - t.used})`)
                  .join(' · ')}
              </p>
            )}
          </>
        )}
      </form>
    </Modal>
  );
}

function EditModal({
  guest,
  tables,
  onClose,
  onSave,
  onDelete,
}: {
  guest: Guest;
  tables: TableUsage[] | null;
  onClose: () => void;
  onSave: (b: object) => Promise<unknown>;
  onDelete: () => Promise<unknown>;
}) {
  const [name, setName] = useState(guest.name);
  const [seats, setSeats] = useState(guest.maxSeats);
  const [table, setTable] = useState(guest.table ?? '');
  const [busy, setBusy] = useState(false);
  // Places que l'invité occupera (confirmées s'il a répondu oui) et celles qu'il occupe déjà
  const own = seatsTaken(guest);
  const need = seatsTaken({ ...guest, maxSeats: seats });
  const picked = tables?.find((t) => t.name === table);
  const tableFull =
    !!picked && (picked.name !== guest.table || need > own) && need > picked.seats - picked.used + (picked.name === guest.table ? own : 0);
  return (
    <Modal
      open
      onClose={onClose}
      title={`Modifier ${guest.name}`}
      footer={
        <>
          <button type="button" className="ui-btn ui-btn-ghost cs-danger-text" onClick={onDelete}>
            Supprimer
          </button>
          <button
            type="button"
            className="ui-btn ui-btn-primary"
            disabled={busy || !name.trim() || tableFull}
            aria-busy={busy}
            onClick={async () => {
              setBusy(true);
              await onSave({ name, maxSeats: seats, ...(tables ? { table } : {}) });
              setBusy(false);
            }}
          >
            <Busy busy={busy} busyText="Enregistrement…">
              Enregistrer
            </Busy>
          </button>
        </>
      }
    >
      <label className="cs-field">
        <span>Nom</span>
        <input className="cs-input" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />
      </label>
      <div className="cs-modal-row">
        <div className="cs-field">
          <span>Places prévues</span>
          <Stepper value={seats} onChange={setSeats} />
        </div>
        {tables && <TableSelect tables={tables} value={table} onChange={setTable} need={need} current={guest.table} own={own} emptyLabel="Pas de table" />}
      </div>
      {guest.status === 'yes' && seats !== guest.maxSeats && (
        <p className="cs-hint">{guest.name} a confirmé {plural(guest.seatsConfirmed, 'place')} : c’est ce nombre qui compte à table.</p>
      )}
    </Modal>
  );
}
