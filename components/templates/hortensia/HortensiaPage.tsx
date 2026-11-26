'use client';
import { useRef, useState } from 'react';
import Countdown from '@/components/invite/Countdown';
import Envelope from '@/components/invite/Envelope';
import Reveal from '@/components/invite/Reveal';
import RsvpForm from '@/components/invite/RsvpForm';
import Gallery from '@/components/invite/Gallery';
import DressCode from '@/components/invite/DressCode';
import Quote from '@/components/invite/Quote';
import Family from '@/components/invite/Family';
import FocusImg from '@/components/invite/FocusImg';
import SeeMore from '@/components/invite/SeeMore';
import ProgramIcon from '@/components/invite/ProgramIcon';
import FallingPetals from '@/components/invite/FallingPetals';
import { eventTitle, formatLongDate, formatTime } from '@/lib/format';
import { storyCopy } from '@/lib/story';
import type { TemplateProps } from '../types';
import './hortensia.css';

const IMG = '/templates/hortensia';
/** Fleurettes d'hortensia blanches qui tombent doucement */
const FLORETS = [1, 2, 3].map((n) => `/templates/hortensia/floret-${n}.svg`);

/** Poussière dorée qui scintille (positions fixes : même rendu serveur / navigateur) */
function Sparkles({ count = 14, seed = 1 }: { count?: number; seed?: number }) {
  let a = seed * 9301;
  const rnd = () => ((a = (a * 9301 + 49297) % 233280) / 233280);
  return (
    <span className="sparkles" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          style={
            {
              left: `${Math.round(rnd() * 100)}%`,
              top: `${Math.round(rnd() * 100)}%`,
              '--d': `${(2.5 + rnd() * 3).toFixed(1)}s`,
              '--delay': `-${(rnd() * 5).toFixed(1)}s`,
              '--s': `${(2 + rnd() * 3).toFixed(1)}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </span>
  );
}
const TZ = 'Indian/Antananarivo';

/** 09.09.2025 */
const numericDate = (iso: string) =>
  new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: TZ }).replace(/\//g, '.');

/** Lien « Ajouter à Google Agenda » (6 h de durée) */
function calendarUrl(event: TemplateProps['event']) {
  const c = event.content;
  const start = new Date(c.date);
  const end = new Date(start.getTime() + 6 * 3600 * 1000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${eventTitle(c.hosts)} — ${c.headline}`,
    dates: `${fmt(start)}/${fmt(end)}`,
    location: [c.venue.name, c.venue.address].filter(Boolean).join(', '),
    details: c.intro ?? '',
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

/** Fleur aquarelle détourée, placée par sa classe CSS */
const Flower = ({ kind, className }: { kind: 'hydrangea' | 'wisteria'; className: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img className={`flower ${className}`} src={`${IMG}/${kind}.webp`} alt="" aria-hidden="true" loading="lazy" decoding="async" />
);

/** Petite feuille (amande) le long d'une branche */
const Leaf = ({ x, y, r }: { x: number; y: number; r: number }) => <ellipse cx={x} cy={y} rx="4.2" ry="1.6" transform={`rotate(${r} ${x} ${y})`} fill="currentColor" />;

/**
 * Monogramme : médaillon ovale à double filet, ouvert en haut pour une fine branche de laurier,
 * initiales en Bodoni décalées (la première en haut à gauche, la seconde en bas à droite),
 * reliées par un trait de plume en diagonale.
 */
function Monogram({ hosts, className = '' }: { hosts: string[]; className?: string }) {
  const [a, b] = [hosts[0]?.trim().charAt(0).toUpperCase() ?? '', hosts[1]?.trim().charAt(0).toUpperCase() ?? ''];
  return (
    <span className={`monogram ${className}`} aria-hidden="true">
      <svg viewBox="0 0 120 164" className="monogram-svg">
        {/* Médaillon : deux ovales ouverts en haut */}
        <path className="mono-draw" pathLength={1} d="M70.8 13.6 A52 72 0 1 1 49.2 13.6" fill="none" stroke="currentColor" strokeWidth="0.9" />
        <path className="mono-draw mono-draw-2" pathLength={1} d="M71.4 19 A47 67 0 1 1 48.6 19" fill="none" stroke="currentColor" strokeWidth="0.45" opacity="0.75" />
        {/* Branche de laurier posée dans l'ouverture */}
        <g className="mono-sprig">
          <path d="M60 15 Q48 13 39 18 M60 15 Q72 13 81 18" fill="none" stroke="currentColor" strokeWidth="0.7" strokeLinecap="round" />
          <Leaf x={53} y={12.2} r={-20} />
          <Leaf x={46} y={13.4} r={-10} />
          <Leaf x={41} y={15.6} r={15} />
          <Leaf x={52} y={16.6} r={25} />
          <Leaf x={45} y={18} r={30} />
          <Leaf x={67} y={12.2} r={20} />
          <Leaf x={74} y={13.4} r={10} />
          <Leaf x={79} y={15.6} r={-15} />
          <Leaf x={68} y={16.6} r={-25} />
          <Leaf x={75} y={18} r={-30} />
          <circle cx="60" cy="15" r="1.6" fill="currentColor" />
        </g>
        {/* Trait de plume entre les initiales */}
        <path className="mono-draw mono-draw-3" pathLength={1} d="M34 128 L86 46" fill="none" stroke="currentColor" strokeWidth="0.5" opacity="0.6" />
        <text x="45" y="78" textAnchor="middle" className="monogram-letter">
          {a}
        </text>
        {b && (
          <text x="76" y="128" textAnchor="middle" className="monogram-letter">
            {b}
          </text>
        )}
      </svg>
    </span>
  );
}

/**
 * Modèle « Hortensia » : papier crème au motif botanique, vert sauge et filets dorés,
 * hortensias et glycines à l'aquarelle, cadres verts à coins échancrés. Les sections vides sont masquées.
 */
export default function HortensiaPage({ event, plan, guest, preview = false }: TemplateProps) {
  const c = event.content;
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  const title = eventTitle(c.hosts);
  const deadlinePassed = c.rsvpDeadline ? new Date(c.rsvpDeadline).getTime() < Date.now() : false;
  const mapQuery = c.venue.mapQuery || `${c.venue.name}, ${c.venue.address}`;
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const hasIcons = c.program.some((p) => p.icon);
  const heroPhoto = c.gallery?.find((p) => !p.toLowerCase().endsWith('.svg'));

  function startMusic() {
    const a = audioRef.current;
    if (!a) return;
    a.play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false));
  }
  function toggleMusic() {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) startMusic();
    else {
      a.pause();
      setPlaying(false);
    }
  }

  return (
    <main className="tpl-hortensia">
      <Envelope
        recipient={guest?.name}
        label="Touchez l’enveloppe pour l’ouvrir"
        onOpen={startMusic}
        decoration={
          <>
            <Flower kind="hydrangea" className="env-flower env-flower-1" />
            <Flower kind="wisteria" className="env-flower env-flower-2" />
            <Flower kind="hydrangea" className="env-flower env-flower-3" />
            <Flower kind="wisteria" className="env-flower env-flower-4" />
          </>
        }
      />

      {c.musicUrl && (
        <>
          <audio ref={audioRef} src={c.musicUrl} loop preload="auto" />
          <button className={`music-btn ${playing ? 'is-playing' : ''}`} onClick={toggleMusic} title={c.musicTitle} aria-label={playing ? 'Couper la musique' : 'Lancer la musique'}>
            <span />
            <span />
            <span />
          </button>
        </>
      )}

      {/* Accueil : la photo du couple, le monogramme et la date */}
      <section className={`h-hero ${heroPhoto ? 'has-photo' : ''}`}>
        {heroPhoto ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="h-hero-blur" src={heroPhoto} alt="" aria-hidden="true" />
            <FocusImg className="h-hero-photo" src={heroPhoto} focus={c.photoFocus?.[heroPhoto]} anchor={[0.5, 0.35]} fallback="50% 25%" aria-hidden="true" fetchPriority="high" />
            <span className="h-hero-veil" aria-hidden="true" />
          </>
        ) : (
          <>
            <Flower kind="wisteria" className="h-hero-flower-1" />
            <Flower kind="hydrangea" className="h-hero-flower-2" />
          </>
        )}
        <FallingPetals count={12} seed={5} sprites={FLORETS} bokehRatio={0.2} className="h-florets" />
        <Sparkles count={16} seed={2} />
        <div className="h-hero-inner">
          <Monogram hosts={c.hosts} className="h-in" />
          <h1 className="sr-only">{title}</h1>
          <p className="h-hero-date h-in" style={{ '--i': 1 } as React.CSSProperties}>
            {numericDate(c.date)}
          </p>
        </div>
      </section>

      {/* Faire-part : carte blanche à filet doré, hortensias dans les coins */}
      <section className="h-sec h-toile h-announce">
        {/* Grand écran : fleurs sur les bords de l'écran */}
        <Flower kind="hydrangea" className="h-edge h-edge-announce-l" />
        <Flower kind="wisteria" className="h-edge h-edge-announce-r" />
        <FallingPetals count={7} seed={9} sprites={FLORETS} bokehRatio={0.2} className="h-florets" />
        <div className="h-inner">
          <Reveal>
            <div className="h-card">
              <Flower kind="hydrangea" className="h-card-flower h-card-flower-1" />
              <Flower kind="hydrangea" className="h-card-flower h-card-flower-2" />
              {guest && <p className="h-dear">Cher(s) {guest.name},</p>}
              <p className="h-names">
                {c.hosts.map((h, i) => (
                  <span key={h}>
                    {i > 0 && <span className="h-amp"> &amp; </span>}
                    {h}
                  </span>
                ))}
              </p>
              {c.hostsFull?.some(Boolean) && <p className="h-fullnames">{c.hostsFull.filter(Boolean).join('  &  ')}</p>}
              <p className="h-label">{c.headline}</p>
              <p className="h-date-long">{formatLongDate(c.date)}</p>
              <p className="h-label">à {formatTime(c.date)}</p>
              <p className="h-venue">{c.venue.name}</p>
              <a className="h-address" href={mapsLink} target="_blank" rel="noreferrer">
                {c.venue.address}
              </a>
              <p className="h-intro">{c.intro}</p>
              {c.quote?.text && (
                <div className="h-quote">
                  <Quote text={c.quote.text} author={c.quote.author} />
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Compte à rebours dans un cadre vert à coins échancrés */}
      <section className="h-sec h-countdown-sec">
        <Flower kind="hydrangea" className="h-edge h-edge-countdown-r" />
        <div className="h-inner">
          <Reveal>
            <div className="h-panel">
              <p className="h-panel-kicker">Le grand jour approche</p>
              <p className="h-panel-title">Plus que</p>
              <Countdown date={c.date} />
              <a className="h-btn h-btn-light" href={calendarUrl(event)} target="_blank" rel="noreferrer">
                Ajouter à mon agenda
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Familles */}
      {c.family && c.family.length > 0 && (
        <section className="h-sec h-toile">
          <div className="h-inner">
            <Reveal>
              <h2 className="h-title">{c.hosts.length > 1 ? 'Nos familles' : 'La famille'}</h2>
              <span className="h-rule" aria-hidden="true" />
            </Reveal>
            <Family members={c.family} />
          </div>
        </section>
      )}

      {/* Histoire, avec une glycine qui retombe dans le coin */}
      {c.story && c.story.length > 0 && (
        <section className="h-sec h-story-sec">
          <Flower kind="wisteria" className="h-story-flower" />
          <div className="h-inner">
            <Reveal>
              <h2 className="h-title">{storyCopy(event.type, c.hosts).title}</h2>
              <span className="h-rule" aria-hidden="true" />
            </Reveal>
            <SeeMore maxHeight={520}>
              <div className="story">
                {c.story.map((s, i) => (
                  <Reveal key={i} delay={i * 120} className="story-item">
                    {s.title && <h3>{s.title}</h3>}
                    <p>{s.text}</p>
                  </Reveal>
                ))}
              </div>
            </SeeMore>
          </div>
        </section>
      )}

      {/* Photos */}
      {c.gallery && c.gallery.length > 0 && (
        <section className="h-sec h-toile section-photos">
          <div className="h-inner">
            <Reveal>
              <h2 className="h-title">{c.hosts.length > 1 ? 'Nos moments' : 'En images'}</h2>
              <span className="h-rule" aria-hidden="true" />
            </Reveal>
            <Gallery photos={c.gallery} focus={c.photoFocus} />
          </div>
        </section>
      )}

      {/* Programme : grand cadre vert, ligne du temps */}
      {c.program.length > 0 && (
        <section className="h-sec h-program-sec">
          <Flower kind="hydrangea" className="h-program-flower" />
          <div className="h-inner">
            <Reveal>
              <div className="h-panel h-panel-tall">
                <h2 className="h-title h-title-light">Le programme</h2>
                <ol className={`h-program ${hasIcons ? 'has-icons' : ''}`}>
                  {c.program.map((p, i) => (
                    <li key={`${p.time}-${p.title}`} className="h-program-item" style={{ '--i': i } as React.CSSProperties}>
                      {hasIcons && (
                        <span className={`h-program-icon ${p.icon ? '' : 'is-empty'}`}>
                          <ProgramIcon name={p.icon} size={18} strokeWidth={1.5} />
                        </span>
                      )}
                      <span className="h-program-time">{p.time}</span>
                      <span className="h-program-title">{p.title}</span>
                      {p.place && <span className="h-program-place">{p.place}</span>}
                      {p.description && <span className="h-program-desc">{p.description}</span>}
                    </li>
                  ))}
                </ol>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* Lieu */}
      <section className="h-sec h-toile h-venue-sec">
        <Flower kind="hydrangea" className="h-edge h-edge-venue-l" />
        <div className="h-inner">
          <Reveal>
            <h2 className="h-title">Le lieu</h2>
            <span className="h-rule" aria-hidden="true" />
            <p className="h-venue h-venue-lg">{c.venue.name}</p>
            <p className="h-muted">{c.venue.address}</p>
            <p className="h-muted">à partir de {formatTime(c.date)}</p>
          </Reveal>
          <Reveal delay={150}>
            <div className="h-map">
              <iframe title={`Carte : ${c.venue.name}`} src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=14&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
            <a className="h-btn" href={mapsLink} target="_blank" rel="noreferrer">
              Itinéraire
            </a>
          </Reveal>
        </div>
      </section>

      {/* Dress code */}
      {c.dressCode && (
        <section className="h-sec section-dress">
          <div className="h-inner">
            <Reveal>
              <div className="h-card h-card-soft">
                <p className="h-label">Tenue souhaitée</p>
                <h2 className="h-title">Dress code</h2>
                <DressCode text={c.dressCode.text} colors={c.dressCode.colors} photos={c.dressCode.photos} focus={c.photoFocus} />
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* Cadeaux */}
      {c.gifts && (
        <section className="h-sec h-toile">
          <div className="h-inner">
            <Reveal>
              <h2 className="h-title">Cadeaux</h2>
              <span className="h-rule" aria-hidden="true" />
              <p className="h-intro">{c.gifts.text}</p>
              {c.gifts.details && <p className="gift-details">{c.gifts.details}</p>}
            </Reveal>
          </div>
        </section>
      )}

      {/* RSVP */}
      <section className="h-sec h-rsvp-sec" id="rsvp">
        <Flower kind="wisteria" className="h-edge h-edge-rsvp-r" />
        <Flower kind="hydrangea" className="h-edge h-edge-rsvp-l" />
        <div className="h-inner">
          <Reveal>
            <h2 className="h-title">{plan.rsvp ? 'Confirmez votre présence' : 'Une question ?'}</h2>
            <span className="h-rule" aria-hidden="true" />
            {c.rsvpDeadline && plan.rsvp && <p className="h-muted">avant le {formatLongDate(c.rsvpDeadline)}</p>}
          </Reveal>
          <Reveal delay={120}>
            {plan.rsvp && guest ? (
              <RsvpForm
                token={guest.token}
                guestName={guest.name}
                maxSeats={guest.maxSeats}
                initialStatus={guest.status}
                initialSeats={guest.seatsConfirmed}
                initialMessage={guest.message}
                deadlinePassed={deadlinePassed}
                deadlineLabel={c.rsvpDeadline ? formatLongDate(c.rsvpDeadline) : undefined}
                ticketEnabled={plan.qrTicket}
              />
            ) : plan.rsvp && preview ? (
              <>
                <p className="rsvp-preview-note">Aperçu du formulaire : chaque invité le remplit depuis son lien personnel.</p>
                <RsvpForm
                  token="APERCU"
                  guestName="Famille Exemple"
                  maxSeats={2}
                  initialStatus="pending"
                  initialSeats={0}
                  deadlinePassed={false}
                  deadlineLabel={c.rsvpDeadline ? formatLongDate(c.rsvpDeadline) : undefined}
                  ticketEnabled={plan.qrTicket}
                  preview
                />
              </>
            ) : plan.rsvp ? (
              <p className="h-intro">La confirmation se fait depuis le lien personnel que vous avez reçu.</p>
            ) : (
              <div className="contacts">
                {(c.contacts ?? []).map((ct) => (
                  <a key={ct.phone} className="h-btn" href={`https://wa.me/${ct.phone}`} target="_blank" rel="noreferrer">
                    WhatsApp {ct.name}
                  </a>
                ))}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* Fin */}
      <footer className="h-sec h-toile h-closing">
        <Flower kind="wisteria" className="h-closing-flower-1" />
        <Flower kind="hydrangea" className="h-closing-flower-2" />
        <FallingPetals count={9} seed={13} sprites={FLORETS} bokehRatio={0.2} className="h-florets" />
        <Sparkles count={12} seed={7} />
        <div className="h-inner">
          <Reveal>
            <Monogram hosts={c.hosts} className="is-green" />
            <p className="h-closing-text">{c.closing ?? 'Avec toute notre affection'}</p>
            <p className="h-names">{title}</p>
            <p className="h-label">
              {numericDate(c.date)} · {c.city}
            </p>
          </Reveal>
        </div>
        <p className="h-made-with">
          Invitation créée avec amour par <strong>Blessed Invite</strong>
        </p>
      </footer>
    </main>
  );
}
