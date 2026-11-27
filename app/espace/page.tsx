import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { store } from '@/lib/store';
import { currentAccount } from '@/lib/accounts';
import { ensureClientToken } from '@/lib/espace';
import { formatAr, getPlan } from '@/lib/plans';
import { guestStats } from '@/lib/guests';
import { paymentInfo, formatPayDate } from '@/lib/payments';
import { receiptKey } from '@/lib/tokens';
import { timeAgo, changeSummary } from '@/lib/rsvp-changes';
import { EVENT_TYPE_LABELS, eventTitle, formatLongDate } from '@/lib/format';
import type { EventRecord, Guest } from '@/lib/types';
import PhonePreview from '@/components/site/PhonePreview';
import LogoutButton from '@/components/account/LogoutButton';
import ShareInvite from '@/components/account/ShareInvite';
import Pagination from '@/components/ui/Pagination';
import { paginate } from '@/lib/paginate';
import './events.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Mes événements — Blessed Invite', robots: { index: false, follow: false } };

const DAY = 86_400_000;
const EVENTS_PER_PAGE = 4;

/** Petites icônes des raccourcis (traits, sans emoji) */
const ICONS: Record<string, React.ReactNode> = {
  guests: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5" />
      <circle cx="17.5" cy="9" r="2.5" />
      <path d="M16.5 14.6c2.6.2 4.3 1.9 5 4.9" />
    </>
  ),
  tables: (
    <>
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="3.5" r="1.5" />
      <circle cx="12" cy="20.5" r="1.5" />
      <circle cx="3.5" cy="12" r="1.5" />
      <circle cx="20.5" cy="12" r="1.5" />
    </>
  ),
  edit: (
    <>
      <path d="M4 20h4L19 9l-4-4L4 16z" />
      <path d="m14 6 4 4" />
    </>
  ),
};
const Icon = ({ name }: { name: string }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {ICONS[name]}
  </svg>
);

/** Ce que le client a de plus utile à faire maintenant pour cet événement */
function nextStep(e: EventRecord, guests: Guest[], base: string, perGuest: boolean, tables: boolean) {
  const draft = e.status === 'draft' && !e.isDemo;
  if (!perGuest) {
    if (draft) return { label: 'Vérifiez votre invitation', hint: 'Le partage sera possible dès sa publication.', href: `${base}/invitation`, cta: 'Vérifier' };
    return { label: 'Partagez votre invitation', hint: 'Un seul lien pour tous vos invités, sur WhatsApp ou Facebook.', href: base, cta: 'Ouvrir' };
  }
  if (!guests.length) return { label: 'Ajoutez vos invités', hint: 'Une invitation par foyer, avec son lien personnel.', href: `${base}/invites`, cta: 'Ajouter' };
  // Avant publication, rien ne peut encore être envoyé
  if (draft) return { label: 'Vérifiez votre invitation', hint: 'L’envoi aux invités sera possible dès sa publication.', href: `${base}/invitation`, cta: 'Vérifier' };
  const notOpened = guests.filter((g) => !g.openedAt).length;
  if (notOpened) return { label: 'Envoyez les invitations', hint: `${notOpened} invité${notOpened > 1 ? 's n’ont' : ' n’a'} pas encore ouvert son lien.`, href: `${base}/invites?filtre=a-envoyer`, cta: 'Envoyer' };
  const pending = guests.filter((g) => g.status === 'pending').length;
  if (pending) return { label: 'Relancez les retardataires', hint: `${pending} invité${pending > 1 ? 's' : ''} sans réponse.`, href: `${base}/invites?filtre=attente`, cta: 'Relancer' };
  const names = new Set((e.tables ?? []).map((t) => t.name));
  const unplaced = guests.filter((g) => g.status === 'yes' && !(g.table && names.has(g.table))).length;
  if (tables && unplaced) return { label: 'Placez vos invités à table', hint: `${unplaced} présent${unplaced > 1 ? 's' : ''} à placer.`, href: `${base}/tables`, cta: 'Placer' };
  return null;
}

/** Accueil du compte client : tous ses événements, chacun avec son invitation affichée dans un téléphone. */
export default async function MyEvents({ searchParams }: { searchParams: Promise<{ avenir?: string; passes?: string }> }) {
  const sp = await searchParams;
  const account = await currentAccount();
  if (!account) redirect('/connexion');

  const now = Date.now();
  const events = await store.listEventsByClientEmail(account.email);
  const cards = await Promise.all(
    events.map(async (e) => {
      const token = await ensureClientToken(e);
      const plan = getPlan(e.plan);
      const guests = plan.perGuestLinks ? await store.listGuests(e.id) : [];
      const s = plan.perGuestLinks ? guestStats(guests) : null;
      const unseen = guests.filter((g) => g.changeSeen === false).length;
      const days = Math.ceil((new Date(e.content.date).getTime() - now) / DAY);
      const base = `/espace/${token}`;
      // Paiement de la commande d'origine (si elle existe)
      const order = e.orderId ? await store.getOrder(e.orderId) : null;
      const pay = order && order.status !== 'cancelled' ? { info: paymentInfo(order), receipt: `/recu/${order.id}?k=${receiptKey(order.id)}`, ref: order.ref } : null;
      return { e, token, base, plan, guests, s, unseen, days, pay, step: e.status === 'live' || plan.perGuestLinks ? nextStep(e, guests, base, plan.perGuestLinks, plan.tables) : null };
    }),
  );
  const upcoming = cards.filter((c) => c.days >= 0);
  const past = cards.filter((c) => c.days < 0).reverse();
  const nextEvent = upcoming[0];
  // Chaque liste a sa propre page dans l'adresse (?avenir=2&passes=1)
  const upPaged = paginate(upcoming, sp.avenir, EVENTS_PER_PAGE);
  const pastPaged = paginate(past, sp.passes, EVENTS_PER_PAGE);
  const pageHref = (key: 'avenir' | 'passes', p: number) => {
    const q = new URLSearchParams({ avenir: String(upPaged.page), passes: String(pastPaged.page), [key]: String(p) });
    return `/espace?${q}#${key === 'avenir' ? 'me-upcoming' : 'me-past'}`;
  };
  // Commandes de ce compte dont l'invitation n'est pas encore créée
  const pending = (await store.listOrders()).filter(
    (o) => (o.clientEmail ?? '').trim().toLowerCase() === account.email && !o.eventId && o.status !== 'cancelled',
  );
  // Dernières réponses, tous événements confondus
  const activity = cards
    .flatMap((c) =>
      c.guests
        .filter((g) => g.respondedAt && g.status !== 'pending')
        .map((g) => {
          const last = g.changes?.[g.changes.length - 1];
          const change = last && last.at === g.respondedAt ? last : null;
          return { g, c, at: g.respondedAt!, change };
        }),
    )
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 5);

  const first = account.name.split(' ')[0];
  const initial = (account.name || account.email).trim().charAt(0).toUpperCase();
  const total = cards.length + pending.length;

  const EventCard = ({ c }: { c: (typeof cards)[number] }) => {
    const live = c.e.status === 'live';
    const title = eventTitle(c.e.content.hosts);
    return (
      <article className={`me-event ${c.days < 0 ? 'is-past' : ''}`}>
        {/* L'invitation telle que les invités la voient */}
        <a className="me-phone" href={`/e/${c.e.slug}`} target="_blank" rel="noreferrer" aria-label={`Voir l’invitation ${title}`}>
          <PhonePreview src={`/e/${c.e.slug}?ouverte=1`} title={`Invitation ${title}`} width={128} />
        </a>

        <div className="me-event-body">
          <div className="me-event-top">
            <p className="me-kicker">{EVENT_TYPE_LABELS[c.e.type]}</p>
            <span className={`me-days ${c.days < 0 ? 'is-past' : c.days <= 30 ? 'is-soon' : ''}`}>{c.days < 0 ? 'Passé' : c.days === 0 ? 'Aujourd’hui' : `J-${c.days}`}</span>
          </div>
          <h2>{title}</h2>
          <p className="me-meta">
            {new Date(c.e.content.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
            <span aria-hidden="true"> · </span>
            {c.e.content.venue.name}
          </p>

          <div className="me-tags">
            <span className={`me-status ${live ? 'is-live' : ''}`}>
              <i aria-hidden="true" />
              {live ? 'Invitation en ligne' : 'En préparation'}
            </span>
            {c.pay &&
              (c.pay.info.state === 'paid' ? (
                <a className="me-pay is-paid" href={c.pay.receipt} target="_blank" rel="noreferrer" title="Voir le reçu de paiement">
                  Payée{c.pay.info.paidAt ? ` le ${formatPayDate(c.pay.info.paidAt)}` : ''} · reçu
                </a>
              ) : c.pay.info.state === 'partial' ? (
                <a className="me-pay is-partial" href={c.pay.receipt} target="_blank" rel="noreferrer" title="Voir le reçu de l’avance">
                  Reste {formatAr(c.pay.info.remaining)} · reçu
                </a>
              ) : (
                <span className="me-pay is-due">Paiement en attente</span>
              ))}
            {c.unseen > 0 && (
              <Link className="me-alert" href={`${c.base}/invites?filtre=modifiees`}>
                {c.unseen} réponse{c.unseen > 1 ? 's' : ''} modifiée{c.unseen > 1 ? 's' : ''}
              </Link>
            )}
          </div>

          {/* Prochaine étape conseillée, en une ligne (le détail est dans l'infobulle) */}
          {c.days >= 0 &&
            (c.step ? (
              <Link href={c.step.href} className="me-step" title={c.step.hint}>
                <span className="me-step-tag">À faire</span>
                <strong>{c.step.label}</strong>
                <span className="me-step-cta" aria-hidden="true">
                  →
                </span>
              </Link>
            ) : (
              c.s && (
                <p className="me-step is-done">
                  <span className="me-step-tag">Prêt</span>
                  <strong>Toutes les réponses sont arrivées</strong>
                </p>
              )
            ))}

          <div className="me-actions">
            <Link href={c.base} className="me-btn me-btn-dark">
              Ouvrir mon espace →
            </Link>
            <nav className="me-quicks" aria-label={`Raccourcis ${title}`}>
              {c.plan.perGuestLinks && (
                <Link href={`${c.base}/invites`} className="me-quick">
                  <Icon name="guests" />
                  <span>Invités</span>
                </Link>
              )}
              {c.plan.tables && (
                <Link href={`${c.base}/tables`} className="me-quick">
                  <Icon name="tables" />
                  <span>Tables</span>
                </Link>
              )}
              <Link href={`${c.base}/invitation`} className="me-quick">
                <Icon name="edit" />
                <span>Modifier</span>
              </Link>
              {!c.plan.perGuestLinks && live && <ShareInvite path={`/e/${c.e.slug}`} title={title} />}
            </nav>
          </div>
        </div>
      </article>
    );
  };

  return (
    <main className="me-page">
      {/* Barre du haut : marque, profil, déconnexion */}
      <nav className="me-top" aria-label="Mon compte">
        <Link href="/" className="me-brand">
          Blessed Invite
        </Link>
        <div className="me-top-actions">
          <Link href="/compte" className="me-avatar" title="Mon profil" aria-label="Mon profil">
            <span aria-hidden="true">{initial}</span>
            <em>Mon profil</em>
          </Link>
          <LogoutButton className="me-icon-btn" icon />
        </div>
      </nav>

      <header className="me-head">
        <div>
          <h1>Bonjour {first}</h1>
          <p className="me-sub">
            {total === 0 ? 'Votre compte est prêt.' : `${total} événement${total > 1 ? 's' : ''} dans votre compte`}
            <span className="me-email">{account.email}</span>
          </p>
        </div>
        <Link className="me-btn me-btn-gold me-new" href="/commander">
          + Nouvel événement
        </Link>
      </header>

      {/* Grand écran : événements à gauche, réponses et ajout à droite ; petit écran : une colonne */}
      <div className="me-layout">
      <div className="me-main">
      {/* Le prochain grand jour : utile seulement s'il y a plusieurs événements (sinon la carte suffit) */}
      {nextEvent && upcoming.length > 1 && (
        <Link href={nextEvent.base} className="me-hero">
          <div className="me-hero-text">
            <span className="me-hero-kicker">Votre prochain événement</span>
            <strong>{eventTitle(nextEvent.e.content.hosts)}</strong>
            <small>
              {EVENT_TYPE_LABELS[nextEvent.e.type]} · <span className="me-cap">{formatLongDate(nextEvent.e.content.date)}</span>
            </small>
          </div>
          <div className="me-hero-count" aria-label={`Dans ${nextEvent.days} jours`}>
            <strong>{nextEvent.days === 0 ? '0' : nextEvent.days}</strong>
            <span>{nextEvent.days === 0 ? 'c’est aujourd’hui' : nextEvent.days > 1 ? 'jours restants' : 'jour restant'}</span>
          </div>
        </Link>
      )}

      {pending.length > 0 && (
        <section className="me-section">
          <h3>En cours de création</h3>
          <div className="me-list">
            {pending.map((o) => (
              <div key={o.id} className="me-pending">
                <span className="me-pending-icon" aria-hidden="true">
                  ✦
                </span>
                <div>
                  <p className="me-kicker">
                    {EVENT_TYPE_LABELS[o.eventType]} · Commande {o.ref}
                  </p>
                  <h2>{o.hosts.join(' & ')}</h2>
                  <p className="me-meta">Commande reçue : nous préparons votre invitation. Elle apparaîtra ici, dans son téléphone, dès qu’elle sera prête.</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {upcoming.length > 0 && (
        <section className="me-section" id="me-upcoming">
          <h3>À venir</h3>
          <div className="me-list">
            {upPaged.items.map((c) => (
              <EventCard key={c.e.id} c={c} />
            ))}
          </div>
          <Pagination {...upPaged} noun="événements" hrefFor={(p) => pageHref('avenir', p)} />
        </section>
      )}

      {past.length > 0 && (
        <section className="me-section" id="me-past">
          <h3>Événements passés</h3>
          <div className="me-list">
            {pastPaged.items.map((c) => (
              <EventCard key={c.e.id} c={c} />
            ))}
          </div>
          <Pagination {...pastPaged} noun="événements" hrefFor={(p) => pageHref('passes', p)} />
        </section>
      )}
      </div>

      <aside className="me-aside">
      {/* Dernières réponses, tous événements confondus */}
      {activity.length > 0 && (
        <section className="me-section">
          <h3>Dernières réponses</h3>
          <ol className="me-feed">
            {activity.map((a) => (
              <li key={`${a.g.id}-${a.at}`} className={a.change ? 'is-change' : `is-${a.g.status}`}>
                <span className="me-feed-dot" aria-hidden="true">
                  {a.change ? '↻' : a.g.status === 'yes' ? '✓' : '×'}
                </span>
                <div>
                  <p>
                    <strong>{a.g.name}</strong>{' '}
                    {a.change ? changeSummary(a.change) : a.g.status === 'yes' ? `a confirmé sa présence${a.g.seatsConfirmed > 1 ? ` (${a.g.seatsConfirmed} pers.)` : ''}` : 'ne pourra pas venir'}
                  </p>
                  <small>
                    <Link href={`${a.c.base}/invites`}>{eventTitle(a.c.e.content.hosts)}</Link> · {timeAgo(a.at, now)}
                  </small>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Toujours visible : ajouter un autre événement (anniversaire, baptême…) */}
      <Link href="/commander" className="me-add">
        <span aria-hidden="true">+</span>
        <div>
          <strong>{total === 0 ? 'Commander ma première invitation' : 'Un autre événement à préparer ?'}</strong>
          <small>Mariage, fiançailles, anniversaire, baptême, réussite… il s’ajoutera à votre compte.</small>
        </div>
      </Link>
      </aside>
      </div>
    </main>
  );
}
