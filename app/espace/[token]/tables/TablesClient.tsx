'use client';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Guest, TableDef } from '@/lib/types';
import { seatsTaken, tableFullError } from '@/lib/tables';
import { Busy, Modal, Spinner, useFeedback } from '@/components/ui/feedback';
import Pagination from '@/components/ui/Pagination';
import { paginate } from '@/lib/paginate';

const TRAY_PAGE = 24;

interface Props {
  token: string;
  tables: TableDef[];
  guests: Guest[];
}

const taken = seatsTaken;
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const initials = (name: string) =>
  name
    .replace(/^(famille|fam\.?|m\.|mme|mr|mlle)\s+/i, '')
    .split(/[\s&,]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

/**
 * Plan de table visuel : chaque table est dessinée ronde avec ses chaises.
 * Placement : glisser-déposer (ordinateur) ou deux touchers (téléphone) : l'invité, puis la table.
 * Vue « Liste » imprimable, recherche « où est assis… ? », placement automatique.
 */
export default function TablesClient({ token, tables, guests }: Props) {
  const router = useRouter();
  const api = `/api/espace/${token}`;
  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [find, setFind] = useState('');
  const [view, setView] = useState<'plan' | 'liste'>('plan');
  const [adding, setAdding] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [auto, setAuto] = useState<{ done: number; total: number } | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);
  const [onlyConfirmed, setOnlyConfirmed] = useState(false);
  const { toast, confirm } = useFeedback();

  const active = guests.filter((g) => g.status !== 'no');
  const absent = guests.filter((g) => g.status === 'no');
  const known = (name?: string) => !!name && tables.some((t) => t.name === name);
  const unplaced = active.filter((g) => !known(g.table));
  const used = (name: string) => active.filter((g) => g.table === name).reduce((s, g) => s + taken(g), 0);
  const totalSeats = tables.reduce((s, t) => s + t.seats, 0);
  const seated = active.filter((g) => known(g.table)).reduce((s, g) => s + taken(g), 0);
  const toSeat = unplaced.reduce((s, g) => s + taken(g), 0);
  const sel = guests.find((g) => g.id === selected) ?? null;
  const menuTable = tables.find((t) => t.name === menu) ?? null;
  const shownUnplaced = unplaced
    .filter((g) => (!query || norm(g.name).includes(norm(query))) && (!onlyConfirmed || g.status === 'yes'))
    // Les confirmés d'abord, puis les grands groupes (plus difficiles à caser)
    .sort((a, b) => Number(b.status === 'yes') - Number(a.status === 'yes') || taken(b) - taken(a));
  // Bac « À placer » paginé ; nouvelle recherche ou filtre → page 1
  const [trayPage, setTrayPage] = useState(1);
  useEffect(() => setTrayPage(1), [query, onlyConfirmed]);
  const trayPaged = paginate(shownUnplaced, trayPage, TRAY_PAGE);

  // « Où est assis… ? »
  const found = useMemo(() => (find.trim().length >= 2 ? active.filter((g) => norm(g.name).includes(norm(find.trim()))) : []), [find, active]);
  const foundTables = new Set(found.map((g) => g.table).filter(Boolean));

  const pct = seated + toSeat ? Math.round((seated / (seated + toSeat)) * 100) : 0;

  // Échap annule la sélection
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && (setSelected(null), setMenu(null));
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const flash = (type: 'ok' | 'err', text: string) => toast(text, type === 'ok' ? 'success' : 'error');
  const NETWORK = { error: 'Pas de connexion internet : réessayez.' };

  async function saveTables(next: (TableDef & { previous?: string })[], okText: string) {
    setBusy(true);
    const res = await fetch(`${api}/tables`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tables: next }) }).catch(() => null);
    const data = res ? await res.json().catch(() => NETWORK) : NETWORK;
    setBusy(false);
    if (!res?.ok) {
      flash('err', data.error);
      return false;
    }
    flash('ok', okText);
    router.refresh();
    return true;
  }

  async function patchTable(g: Guest, table: string) {
    const res = await fetch(`${api}/guests/${g.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ table }) }).catch(() => null);
    const data = res ? await res.json().catch(() => NETWORK) : NETWORK;
    return res?.ok ? null : String(data.error);
  }

  async function assign(g: Guest, table: string) {
    setBusy(true);
    const err = await patchTable(g, table);
    setBusy(false);
    if (err) return flash('err', err);
    setSelected(null);
    flash('ok', table ? `${g.name} → ${table}` : `${g.name} n’a plus de table`);
    router.refresh();
  }

  async function placeAt(g: Guest, t: TableDef) {
    if (busy) return;
    if (g.table === t.name) return setSelected(null);
    // Table pleine : placement bloqué (même règle que le serveur)
    const error = tableFullError(t.name, t.seats - used(t.name), taken(g));
    if (error) return flash('err', error);
    assign(g, t.name);
  }

  function onTableClick(t: TableDef) {
    if (sel) placeAt(sel, t);
  }

  /** Placement automatique : les confirmés d'abord, les plus grands groupes d'abord, dans la table la plus remplie qui a encore la place. */
  function planAuto() {
    const free = new Map(tables.map((t) => [t.name, t.seats - used(t.name)]));
    const plan: { g: Guest; table: string }[] = [];
    const left: Guest[] = [];
    const queue = [...unplaced].sort((a, b) => Number(b.status === 'yes') - Number(a.status === 'yes') || taken(b) - taken(a));
    for (const g of queue) {
      const fits = [...free.entries()].filter(([, f]) => f >= taken(g)).sort((a, b) => a[1] - b[1]);
      if (!fits.length) {
        left.push(g);
        continue;
      }
      const [name] = fits[0];
      plan.push({ g, table: name });
      free.set(name, (free.get(name) ?? 0) - taken(g));
    }
    return { plan, left };
  }

  async function runAuto() {
    const { plan, left } = planAuto();
    if (!plan.length)
      return flash('err', left.length ? 'Pas assez de places libres : ajoutez une table ou des chaises.' : 'Tout le monde est déjà placé.');
    const ok = await confirm({
      title: 'Placer automatiquement ?',
      message: (
        <>
          <p style={{ margin: '0 0 0.5rem' }}>
            {plan.length} invitation(s) vont être réparties dans les tables qui ont de la place (les confirmés et les grands groupes d’abord).
            {left.length > 0 && ` ${left.length} ne pourront pas être placée(s) faute de place.`}
          </p>
          <p style={{ margin: 0 }}>Vous pourrez ensuite déplacer qui vous voulez.</p>
        </>
      ),
      confirmLabel: `Placer ${plan.length} invitation(s)`,
    });
    if (!ok) return;
    setBusy(true);
    setAuto({ done: 0, total: plan.length });
    let errors = 0;
    for (let i = 0; i < plan.length; i++) {
      if (await patchTable(plan[i].g, plan[i].table)) errors++;
      setAuto({ done: i + 1, total: plan.length });
    }
    setAuto(null);
    setBusy(false);
    router.refresh();
    if (errors) flash('err', `${plan.length - errors} placée(s), ${errors} erreur(s) : réessayez.`);
    else flash('ok', `${plan.length} invitation(s) placée(s) automatiquement`);
  }

  function nextName(offset = 0) {
    let n = tables.length + 1 + offset;
    while (tables.some((t) => t.name === `Table ${n}`)) n++;
    return `Table ${n}`;
  }

  // Glisser-déposer (ordinateur)
  const dragProps = (g: Guest) => ({
    draggable: true,
    onDragStart: (e: React.DragEvent) => {
      e.dataTransfer.setData('text/plain', g.id);
      e.dataTransfer.effectAllowed = 'move';
      setSelected(g.id);
    },
    onDragEnd: () => (setDragOver(null), setSelected(null)),
  });
  const dropProps = (t: TableDef) => ({
    onDragOver: (e: React.DragEvent) => {
      e.preventDefault();
      if (dragOver !== t.name) setDragOver(t.name);
    },
    onDragLeave: () => setDragOver((d) => (d === t.name ? null : d)),
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(null);
      const g = guests.find((x) => x.id === e.dataTransfer.getData('text/plain'));
      if (g) placeAt(g, t);
    },
  });

  return (
    <>
      <section className="cs-pagehead">
        <div>
          <h2>Plan de table</h2>
          <p className="tp-intro-desktop">Glissez un invité sur une table, ou cliquez sur l’invité puis sur la table. Sa table s’affichera sur son billet et à l’entrée.</p>
          <p className="tp-intro-mobile">Touchez un invité, puis la table où il s’assoit.</p>
        </div>
        <div className="cs-pagehead-actions">
          <button type="button" className="cs-btn cs-btn-outline cs-btn-sm cs-hide-mobile" onClick={() => (setView('liste'), setTimeout(() => window.print(), 80))}>
            Imprimer
          </button>
          <button type="button" className="cs-btn cs-btn-dark cs-btn-sm" onClick={() => setAdding(true)}>
            + Tables
          </button>
        </div>
      </section>

      {/* Indicateurs */}
      <section className="tp-kpis" aria-label="Résumé du placement">
        <div className="tp-kpi tp-kpi-main">
          <svg viewBox="0 0 64 64" className="tp-ring" aria-hidden="true">
            <circle cx="32" cy="32" r="26" className="tp-ring-track" />
            <circle cx="32" cy="32" r="26" className="tp-ring-value" strokeDasharray={`${(pct / 100) * 163.4} 163.4`} />
          </svg>
          <div>
            <strong>{pct}%</strong>
            <span>des personnes placées</span>
          </div>
        </div>
        <div className="tp-kpi">
          <strong>{seated}</strong>
          <span>placée{seated > 1 ? 's' : ''}</span>
        </div>
        <div className={`tp-kpi ${toSeat ? 'is-warn' : 'is-ok'}`}>
          <strong>{toSeat}</strong>
          <span>à placer</span>
        </div>
        <div className="tp-kpi">
          <strong>
            {Math.max(0, totalSeats - seated)}
            <small> / {totalSeats}</small>
          </strong>
          <span>
            places libres · {tables.length} table{tables.length > 1 ? 's' : ''}
          </span>
        </div>
      </section>
      {totalSeats > 0 && seated + toSeat > totalSeats && (
        <p className="cs-banner cs-banner-warn">
          Il manque {seated + toSeat - totalSeats} place(s) : ajoutez une table ou des chaises.{' '}
          <button type="button" className="cs-link-btn" onClick={() => setAdding(true)}>
            Ajouter une table
          </button>
        </p>
      )}

      {/* Barre d'outils */}
      {tables.length > 0 && (
        <div className="tp-toolbar">
          <div className="tp-find">
            <input className="cs-input cs-input-sm" type="search" placeholder="Où est assis… ? (nom d’un invité)" value={find} onChange={(e) => setFind(e.target.value)} aria-label="Trouver la table d’un invité" />
            {find.trim().length >= 2 && (
              <span className="tp-find-result" role="status">
                {found.length === 0
                  ? 'Aucun invité trouvé'
                  : found
                      .slice(0, 3)
                      .map((g) => `${g.name} → ${g.table && known(g.table) ? g.table : 'pas encore placé'}`)
                      .join(' · ') + (found.length > 3 ? ` · +${found.length - 3}` : '')}
              </span>
            )}
          </div>
          <div className="cs-segment tp-views" role="tablist" aria-label="Affichage">
            <button type="button" role="tab" aria-selected={view === 'plan'} className={view === 'plan' ? 'is-active' : ''} onClick={() => setView('plan')}>
              Plan
            </button>
            <button type="button" role="tab" aria-selected={view === 'liste'} className={view === 'liste' ? 'is-active' : ''} onClick={() => setView('liste')}>
              Liste
            </button>
          </div>
          {unplaced.length > 0 && (
            <button type="button" className="cs-btn cs-btn-gold cs-btn-sm" onClick={runAuto} disabled={busy} aria-busy={!!auto}>
              {auto ? (
                <>
                  <Spinner /> {auto.done}/{auto.total}
                </>
              ) : (
                '✦ Placement auto'
              )}
            </button>
          )}
        </div>
      )}

      <div className={`tp-layout ${view === 'liste' ? 'is-list' : ''}`}>
        {/* Invités à placer */}
        <aside className={`tp-tray ${unplaced.length === 0 && active.length > 0 ? 'is-empty' : ''}`} aria-label="Invités à placer">
          <div className="tp-tray-head">
            <h3>À placer</h3>
            <span>{unplaced.length}</span>
          </div>
          {unplaced.length > 6 && (
            <input className="cs-input cs-input-sm tp-search" type="search" placeholder="Rechercher…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Rechercher un invité à placer" />
          )}
          {unplaced.some((g) => g.status !== 'yes') && unplaced.length > 0 && (
            <label className="tp-only">
              <input type="checkbox" checked={onlyConfirmed} onChange={(e) => setOnlyConfirmed(e.target.checked)} /> Seulement les confirmés
            </label>
          )}
          {unplaced.length === 0 ? (
            <p className="tp-done">{active.length ? 'Tous vos invités ont une table 🎉' : 'Ajoutez d’abord vos invités dans l’onglet Invités.'}</p>
          ) : (
            <ul className="tp-chips" id="tp-tray-list">
              {trayPaged.items.map((g) => (
                <li key={g.id}>
                  <button
                    type="button"
                    className={`tp-chip ${selected === g.id ? 'is-selected' : ''}`}
                    onClick={() => setSelected(selected === g.id ? null : g.id)}
                    aria-pressed={selected === g.id}
                    {...dragProps(g)}
                  >
                    <i className={g.status === 'yes' ? 'is-yes' : ''} aria-hidden="true" />
                    <span>{g.name}</span>
                    <b>{taken(g)}</b>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <Pagination {...trayPaged} noun="à placer" onPage={setTrayPage} className="pg-compact" />
          <p className="tp-legend">
            <i className="is-yes" /> a confirmé · <i /> sans réponse · chiffre = places
          </p>
          {absent.length > 0 && (
            <details className="tp-absent">
              <summary>{absent.length} absent(s), non placé(s)</summary>
              <p>{absent.map((g) => g.name).join(', ')}</p>
            </details>
          )}
        </aside>

        {/* Tables */}
        <section className="tp-floor">
          {tables.length === 0 ? (
            <div className="tp-empty">
              <TableDrawing seats={8} used={0} />
              <p>Créez votre première table pour commencer le plan.</p>
              <button type="button" className="cs-btn cs-btn-dark" onClick={() => setAdding(true)}>
                + Ajouter des tables
              </button>
            </div>
          ) : view === 'liste' ? (
            <div className="tp-list">
              <h3 className="tp-print-title">Plan de table</h3>
              {tables.map((t) => {
                const list = active.filter((g) => g.table === t.name);
                const u = used(t.name);
                return (
                  <article key={t.name} className={`tp-list-table ${foundTables.has(t.name) ? 'is-found' : ''}`}>
                    <header>
                      <h4>{t.name}</h4>
                      <span className={u > t.seats ? 'is-over' : u === t.seats ? 'is-full' : ''}>
                        {u}/{t.seats}
                      </span>
                      <button type="button" className="tp-more" onClick={() => setMenu(t.name)} aria-label={`Réglages de ${t.name}`}>
                        ⋯
                      </button>
                    </header>
                    {list.length ? (
                      <ol>
                        {list.map((g) => (
                          <li key={g.id}>
                            <span>{g.name}</span>
                            <small>
                              {taken(g)} pl.{g.status !== 'yes' && ' · sans réponse'}
                            </small>
                            <button type="button" className="cs-link-btn" onClick={() => assign(g, '')} disabled={busy} aria-label={`Retirer ${g.name} de ${t.name}`}>
                              Retirer
                            </button>
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <p className="tp-table-empty">Personne pour l’instant</p>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="tp-tables">
              {tables.map((t) => {
                const list = active.filter((g) => g.table === t.name);
                const u = used(t.name);
                const free = t.seats - u;
                const fits = sel ? taken(sel) <= free || sel.table === t.name : false;
                return (
                  <article
                    key={t.name}
                    className={`tp-table ${sel ? (fits ? 'is-target' : 'is-target is-tight') : ''} ${sel?.table === t.name ? 'is-current' : ''} ${u > t.seats ? 'is-over' : ''} ${dragOver === t.name ? 'is-drop' : ''} ${foundTables.has(t.name) ? 'is-found' : ''}`}
                    onClick={() => onTableClick(t)}
                    {...dropProps(t)}
                  >
                    <div className="tp-table-top">
                      <TableDrawing seats={t.seats} used={u} label={`${u}/${t.seats}`} />
                      {sel && sel.table !== t.name && (
                        <span className="tp-drop">{fits ? `Placer ici · ${free} libre${free > 1 ? 's' : ''}` : free > 0 ? `${free} libre${free > 1 ? 's' : ''} seulement` : 'Complète'}</span>
                      )}
                    </div>
                    <div className="tp-table-head">
                      <h4>{t.name}</h4>
                      <button
                        type="button"
                        className="tp-more"
                        aria-label={`Réglages de ${t.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setMenu(t.name);
                        }}
                      >
                        ⋯
                      </button>
                    </div>
                    <div className="tp-meter" aria-hidden="true">
                      <i style={{ width: `${Math.min(100, (u / t.seats) * 100)}%` }} />
                    </div>
                    <p className={`tp-table-status ${u > t.seats ? 'is-over' : free === 0 ? 'is-full' : ''}`}>
                      {u > t.seats ? `${u - t.seats} personne(s) de trop` : free === 0 ? 'Complète ✓' : `${free} place${free > 1 ? 's' : ''} libre${free > 1 ? 's' : ''}`}
                    </p>

                    {list.length > 0 ? (
                      <ul className="tp-guests">
                        {list.map((g) => (
                          <li key={g.id}>
                            <button
                              type="button"
                              className={`tp-guest ${selected === g.id ? 'is-selected' : ''} ${found.some((x) => x.id === g.id) ? 'is-found' : ''}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelected(selected === g.id ? null : g.id);
                              }}
                              title="Toucher ou glisser pour déplacer"
                              {...dragProps(g)}
                            >
                              <span className={`tp-avatar ${g.status === 'yes' ? 'is-yes' : ''}`} aria-hidden="true">
                                {initials(g.name)}
                              </span>
                              <span className="tp-guest-name">{g.name}</span>
                              <b>{taken(g)}</b>
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="tp-table-empty">{sel ? 'Touchez pour placer ici' : 'Glissez un invité ici'}</p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <Modal open={adding} onClose={() => setAdding(false)} title="Ajouter des tables">
        <AddTables
          suggestion={nextName()}
          busy={busy}
          onAdd={async (name, seats, count) => {
            const created: TableDef[] = [];
            if (count === 1) created.push({ name: name.trim() || nextName(), seats });
            else
              for (let i = 0; created.length < count; i++) {
                const n = `Table ${tables.length + 1 + i}`;
                if (!tables.some((t) => t.name === n)) created.push({ name: n, seats });
              }
            if (await saveTables([...tables, ...created], count === 1 ? `${created[0].name} ajoutée` : `${count} tables ajoutées`)) setAdding(false);
          }}
        />
      </Modal>

      {/* Réglages d'une table (fenêtre) */}
      {menuTable && (
        <Modal open onClose={() => setMenu(null)} title={`Réglages · ${menuTable.name}`} size="sm">
          <TableMenu
            key={menuTable.name}
            table={menuTable}
            busy={busy}
            onClose={() => setMenu(null)}
            onSave={async (name, seats) => {
              const ok = await saveTables(
                tables.map((x) => (x.name === menuTable.name ? { name, seats, previous: menuTable.name } : x)),
                'Table mise à jour',
              );
              if (ok) setMenu(null);
            }}
            onDelete={async () => {
              const n = active.filter((g) => g.table === menuTable.name).length;
              if (!(await confirm({ title: `Supprimer ${menuTable.name} ?`, message: n ? `Ses ${n} invité(s) reviendront dans « À placer ».` : 'La table est vide.', confirmLabel: 'Supprimer', danger: true })))
                return;
              if (await saveTables(tables.filter((x) => x.name !== menuTable.name), `${menuTable.name} supprimée`)) setMenu(null);
            }}
          />
        </Modal>
      )}

      {/* Barre d'action pendant un placement */}
      {sel && (
        <div className="tp-actionbar" role="status">
          <span>
            {sel.table ? 'Déplacer' : 'Placer'} <strong>{sel.name}</strong> ({taken(sel)} pl.) : touchez une table
          </span>
          <div>
            {sel.table && (
              <button type="button" className="cs-btn cs-btn-ghost cs-btn-sm" onClick={() => assign(sel, '')} disabled={busy}>
                <Busy busy={busy}>Retirer de {sel.table}</Busy>
              </button>
            )}
            <button type="button" className="cs-btn cs-btn-outline cs-btn-sm" onClick={() => setSelected(null)}>
              Annuler
            </button>
          </div>
        </div>
      )}
    </>
  );
}

/** Dessin d'une table ronde avec ses chaises : dorées = occupées, vides = libres, rouges = en trop. */
function TableDrawing({ seats, used, label }: { seats: number; used: number; label?: string }) {
  const n = Math.max(seats, used);
  const r = n <= 10 ? 7 : n <= 16 ? 5.5 : n <= 26 ? 4 : 3;
  const dots = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return { x: 60 + 46 * Math.cos(a), y: 60 + 46 * Math.sin(a), state: i < Math.min(used, seats) ? 'on' : i < seats ? 'off' : 'over' };
  });
  return (
    <svg className="tp-drawing" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="31" className="tp-drawing-table" />
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={r} className={`tp-seat is-${d.state}`} />
      ))}
      {label && (
        <text x="60" y="65" textAnchor="middle" className="tp-drawing-label">
          {label}
        </text>
      )}
    </svg>
  );
}

function Stepper({ value, min, max, onChange, label }: { value: number; min: number; max: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="cs-stepper">
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))} aria-label={`${label} : moins`}>
        −
      </button>
      <output>{value}</output>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))} aria-label={`${label} : plus`}>
        +
      </button>
    </div>
  );
}

function AddTables({ suggestion, busy, onAdd }: { suggestion: string; busy: boolean; onAdd: (name: string, seats: number, count: number) => void }) {
  const [count, setCount] = useState(1);
  const [name, setName] = useState('');
  const [seats, setSeats] = useState(8);
  return (
    <div className="tp-add">
      <div className="tp-add-row">
        <div className="cs-field">
          <span>Nombre de tables</span>
          <Stepper value={count} min={1} max={30} onChange={setCount} label="Nombre de tables" />
        </div>
        <div className="cs-field">
          <span>Places par table</span>
          <Stepper value={seats} min={1} max={50} onChange={setSeats} label="Places" />
        </div>
        {count === 1 && (
          <label className="cs-field cs-grow">
            <span>Nom (facultatif)</span>
            <input className="cs-input" value={name} onChange={(e) => setName(e.target.value)} placeholder={`${suggestion}, « Famille », « Mariés »…`} maxLength={60} />
          </label>
        )}
      </div>
      <div className="tp-add-preview">
        <TableDrawing seats={seats} used={0} />
        <span>
          {count === 1 ? '1 table' : `${count} tables`} de {seats} places = <strong>{count * seats} places</strong>
        </span>
        <button type="button" className="cs-btn cs-btn-dark" disabled={busy} aria-busy={busy} onClick={() => onAdd(name, seats, count)}>
          <Busy busy={busy} busyText="Création…">
            Créer
          </Busy>
        </button>
      </div>
    </div>
  );
}

function TableMenu({ table, busy, onSave, onDelete, onClose }: { table: TableDef; busy: boolean; onSave: (name: string, seats: number) => void; onDelete: () => void; onClose: () => void }) {
  const [name, setName] = useState(table.name);
  const [seats, setSeats] = useState(table.seats);
  return (
    <div className="tp-menu" onClick={(e) => e.stopPropagation()}>
      <label className="cs-field">
        <span>Nom de la table</span>
        <input className="cs-input cs-input-sm" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
      </label>
      <div className="cs-field">
        <span>Places</span>
        <Stepper value={seats} min={1} max={50} onChange={setSeats} label="Places" />
      </div>
      <div className="tp-menu-actions">
        <button type="button" className="cs-btn cs-btn-dark cs-btn-sm" disabled={busy || !name.trim()} aria-busy={busy} onClick={() => onSave(name.trim(), seats)}>
          <Busy busy={busy} busyText="Enregistrement…">
            Enregistrer
          </Busy>
        </button>
        <button type="button" className="cs-btn cs-btn-ghost cs-btn-sm" onClick={onClose}>
          Fermer
        </button>
        <button type="button" className="cs-link-btn cs-danger" onClick={onDelete}>
          Supprimer la table
        </button>
      </div>
    </div>
  );
}
