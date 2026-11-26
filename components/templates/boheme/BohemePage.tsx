'use client';
import { useEffect, useRef, useState } from 'react';
import Envelope from '@/components/invite/Envelope';
import Countdown from '@/components/invite/Countdown';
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
import './boheme.css';

const IMG = '/templates/boheme';
const TZ = 'Indian/Antananarivo';
/** Feuilles dorées qui tombent */
const LEAVES = Array.from({ length: 8 }, (_, i) => `${IMG}/leaf-${i + 1}.webp`);

const dayName = (iso: string) => new Date(iso).toLocaleDateString('fr-FR', { weekday: 'long', timeZone: TZ });
const dayMonthYear = (iso: string) => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ });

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

/** Illustration détourée, placée par sa classe CSS */
const Art = ({ name, className, eager = false }: { name: string; className: string; eager?: boolean }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img className={`art ${className}`} src={`${IMG}/${name}.webp`} alt="" aria-hidden="true" loading={eager ? 'eager' : 'lazy'} decoding="async" />
);

/** Étoiles scintillantes (positions fixes : même rendu serveur / navigateur) */
function Twinkles({ count = 10, seed = 1, avoidFaces = false }: { count?: number; seed?: number; avoidFaces?: boolean }) {
  let a = seed * 7919;
  const rnd = () => (a = (a * 9301 + 49297) % 233280) / 233280;
  /**
   * Sur la photo du couple, les visages occupent le centre de la moitié haute.
   * Les étoiles vont alors seulement sur les bords (haut de l'écran) ou autour des prénoms (bas de l'écran).
   */
  // Zones sûres même sur une photo serrée : tout en haut des coins, ou en bas autour des prénoms et de la date
  const SAFE: [number, number][] = [
    [8, 6],
    [92, 8],
    [10, 64],
    [90, 66],
    [22, 76],
    [80, 80],
    [14, 90],
    [86, 92],
  ];
  if (avoidFaces) {
    return (
      <span className="twinkles" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => {
          const [x, y] = SAFE[(i * 3 + seed) % SAFE.length];
          return (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={i}
              src={`${IMG}/sparkle.webp`}
              alt=""
              style={
                {
                  left: `${x + Math.round((rnd() - 0.5) * 4)}%`,
                  top: `${y + Math.round((rnd() - 0.5) * 4)}%`,
                  width: `${Math.round(22 + rnd() * 24)}px`,
                  '--d': `${(3.2 + rnd() * 2.6).toFixed(1)}s`,
                  '--delay': `-${(rnd() * 5).toFixed(1)}s`,
                } as React.CSSProperties
              }
            />
          );
        })}
      </span>
    );
  }
  return (
    <span className="twinkles" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        // Étoile scintillante (image fournie, détourée)
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={i}
          src={`${IMG}/sparkle.webp`}
          alt=""
          style={
            {
              left: `${Math.round(6 + rnd() * 86)}%`,
              top: `${Math.round(6 + rnd() * 80)}%`,
              width: `${Math.round(22 + rnd() * 26)}px`,
              '--d': `${(3.2 + rnd() * 2.6).toFixed(1)}s`,
              '--delay': `-${(rnd() * 5).toFixed(1)}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </span>
  );
}

/**
 * Modèle « Bohème » : papier sable, terracotta et or, fleurs séchées et pampa à l'aquarelle,
 * feuilles dorées qui tombent. Les sections vides sont masquées.
 */
export default function BohemePage({ event, plan, guest, preview = false }: TemplateProps) {
  const c = event.content;
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  const title = eventTitle(c.hosts);
  const deadlinePassed = c.rsvpDeadline ? new Date(c.rsvpDeadline).getTime() < Date.now() : false;
  const mapQuery = c.venue.mapQuery || `${c.venue.name}, ${c.venue.address}`;
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const hasIcons = c.program.some((p) => p.icon);
  const heroPhoto = c.gallery?.find((p) => !p.toLowerCase().endsWith('.svg'));

  // Les bouquets des bords éclosent quand leur section arrive à l'écran
  const rootRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const els = rootRef.current?.querySelectorAll('.b-edge');
    if (!els?.length) return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.15 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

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
    <main className="tpl-boheme" ref={rootRef}>
      {/* Dégradé doré partagé par les étoiles */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <radialGradient id="tw">
            <stop offset="0" stopColor="#fffaf0" />
            <stop offset="0.5" stopColor="#f3d9a4" />
            <stop offset="1" stopColor="#c99a4e" />
          </radialGradient>
        </defs>
      </svg>

      <Envelope
        recipient={guest?.name}
        label="Touchez l’enveloppe pour l’ouvrir"
        onOpen={startMusic}
        decoration={
          <>
            <FallingPetals count={14} seed={8} sprites={LEAVES} bokehRatio={0.3} className="b-leaves" />
            <Twinkles count={5} seed={5} />
            <Art name="bouquet" className="gfd gfd-1" />
            <Art name="peony" className="gfd gfd-2" />
            <Art name="corner" className="gfd gfd-3" />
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

      {/* Accueil simple : la photo du couple en grand, les prénoms empilés autour des alliances, des étoiles */}
      <section className={`b-hero ${heroPhoto ? 'has-photo' : ''}`}>
        {heroPhoto ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="b-hero-blur" src={heroPhoto} alt="" aria-hidden="true" />
            <FocusImg className="b-hero-photo" src={heroPhoto} focus={c.photoFocus?.[heroPhoto]} anchor={[0.5, 0.3]} fallback="50% 20%" alt="" aria-hidden="true" fetchPriority="high" />
            <span className="b-hero-veil" aria-hidden="true" />
          </>
        ) : (
          <Art name="bouquet" className="b-hero-bouquet b-in" eager />
        )}
        <FallingPetals count={8} seed={4} sprites={LEAVES} bokehRatio={0.2} className="b-leaves" />
        <Twinkles count={4} seed={3} avoidFaces={!!heroPhoto} />
        <div className="b-hero-content">
          <p className="b-kicker b-in" style={{ '--i': 0 } as React.CSSProperties}>
            {c.headline}
          </p>
          <h1 className="b-hero-names b-in" style={{ '--i': 1 } as React.CSSProperties}>
            <span className="b-hero-name">{c.hosts[0]}</span>
            {c.hosts.length > 1 && (
              <>
                <Art name="rings" className="b-hero-rings" eager />
                <span className="sr-only"> et </span>
                <span className="b-hero-name">{c.hosts.slice(1).join(' & ')}</span>
              </>
            )}
          </h1>
          <p className="b-hero-date b-in" style={{ '--i': 2 } as React.CSSProperties}>
            {dayMonthYear(c.date)} · {c.city}
          </p>
        </div>
        <a className="b-scroll b-in" href="#bienvenue" style={{ '--i': 3 } as React.CSSProperties} aria-label="Découvrir l’invitation">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </a>
      </section>

      {/* Mot d'accueil, lieu sur un ruban terracotta, citation */}
      <section className="b-sec b-welcome" id="bienvenue">
        <Art name="peony" className="b-edge b-edge-peony" />
        {/* Grand écran : texte à gauche, compte à rebours à droite */}
        <div className="b-inner b-split b-split-welcome">
          <div className="b-col">
          <Reveal>
            {guest && <p className="b-dear">Cher(s) {guest.name},</p>}
            <p className="b-intro">{c.intro}</p>
          </Reveal>
          <Reveal delay={120}>
            <p className="b-day">{dayName(c.date)}</p>
            <p className="b-bigdate">{dayMonthYear(c.date)}</p>
            <p className="b-time">à {formatTime(c.date)}</p>
          </Reveal>
          <Reveal delay={200}>
            <a className="b-ribbon" href={mapsLink} target="_blank" rel="noreferrer">
              <strong>{c.venue.name}</strong>
              <span>{c.venue.address}</span>
            </a>
          </Reveal>
          {c.quote?.text && (
            <Reveal delay={260}>
              <div className="b-quote">
                <Quote text={c.quote.text} author={c.quote.author} />
              </div>
            </Reveal>
          )}
          </div>
          {/* Compte à rebours dans le cadre terracotta fleuri */}
          <div className="b-col b-col-count b-count-sec">
            <Twinkles count={2} seed={11} />
            <Reveal>
              <div className="b-frame">
                <p className="b-frame-kicker">Rendez-vous dans</p>
                <Countdown date={c.date} />
                <a className="b-btn b-btn-light" href={calendarUrl(event)} target="_blank" rel="noreferrer">
                  Ajouter à mon agenda
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Programme */}
      {c.program.length > 0 && (
        <section className="b-sec b-program-sec">
          <FallingPetals count={6} seed={21} sprites={LEAVES} bokehRatio={0} className="b-leaves" />
          <Art name="corner" className="b-edge b-edge-program" />
          <div className="b-inner b-split">
            <Reveal className="b-col b-col-head">
              <h2 className="b-title">Programme</h2>
              <p className="b-sub">Nous vous invitons à partager ces moments</p>
            </Reveal>
            <Reveal className="b-col">
              <ol className={`b-program ${hasIcons ? 'has-icons' : ''}`}>
                {c.program.map((p, i) => (
                  <li key={`${p.time}-${p.title}`} className="b-program-item" style={{ '--i': i } as React.CSSProperties}>
                    <span className="b-program-time">{p.time}</span>
                    <span className="b-program-dot">{hasIcons && <ProgramIcon name={p.icon} size={16} strokeWidth={1.6} />}</span>
                    <span className="b-program-text">
                      <strong>{p.title}</strong>
                      {p.place && <em>{p.place}</em>}
                      {p.description && <small>{p.description}</small>}
                    </span>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </section>
      )}

      {/* Histoire */}
      {c.story && c.story.length > 0 && (
        <section className="b-sec b-story-sec">
          <Art name="bouquet" className="b-edge b-edge-story" />
          <div className="b-inner b-split">
            <Reveal className="b-col b-col-head">
              <h2 className="b-title">{storyCopy(event.type, c.hosts).title}</h2>
            </Reveal>
            <div className="b-col">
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
          </div>
        </section>
      )}

      {/* Familles */}
      {c.family && c.family.length > 0 && (
        <section className="b-sec">
          <div className="b-inner">
            <Reveal>
              <h2 className="b-title">{c.hosts.length > 1 ? 'Nos familles' : 'La famille'}</h2>
            </Reveal>
            <Family members={c.family} />
          </div>
        </section>
      )}

      {/* Photos */}
      {c.gallery && c.gallery.length > 0 && (
        <section className="b-sec section-photos">
          <div className="b-inner">
            <Reveal>
              <h2 className="b-title">{c.hosts.length > 1 ? 'Nos moments' : 'En images'}</h2>
            </Reveal>
            <Gallery photos={c.gallery} focus={c.photoFocus} />
          </div>
        </section>
      )}

      {/* Lieu */}
      <section className="b-sec">
        <Art name="peony" className="b-edge b-edge-venue" />
        <div className="b-inner b-split">
          <Reveal className="b-col b-col-head">
            <h2 className="b-title">Le lieu</h2>
            <p className="b-venue">{c.venue.name}</p>
            <p className="b-muted">{c.venue.address}</p>
          </Reveal>
          <Reveal delay={150} className="b-col">
            <div className="b-map">
              <iframe title={`Carte : ${c.venue.name}`} src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=14&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
            <a className="b-btn" href={mapsLink} target="_blank" rel="noreferrer">
              Itinéraire
            </a>
          </Reveal>
        </div>
      </section>

      {/* Dress code */}
      {c.dressCode && (
        <section className="b-sec section-dress">
          <div className="b-inner">
            <Reveal>
              <h2 className="b-title">Dress code</h2>
            </Reveal>
            <DressCode text={c.dressCode.text} colors={c.dressCode.colors} photos={c.dressCode.photos} focus={c.photoFocus} />
          </div>
        </section>
      )}

      {/* Cadeaux */}
      {c.gifts && (
        <section className="b-sec">
          <div className="b-inner">
            <Reveal>
              <h2 className="b-title">Cadeaux</h2>
              <p className="b-intro">{c.gifts.text}</p>
              {c.gifts.details && <p className="gift-details">{c.gifts.details}</p>}
            </Reveal>
          </div>
        </section>
      )}

      {/* RSVP */}
      <section className="b-sec b-rsvp-sec" id="rsvp">
        <Art name="corner" className="b-edge b-edge-rsvp" />
        <div className="b-inner b-split">
          <Reveal className="b-col b-col-head">
            <h2 className="b-title">{plan.rsvp ? 'Confirmation' : 'Une question ?'}</h2>
            {plan.rsvp && c.rsvpDeadline && (
              <p className="b-sub">
                avant le <strong>{formatLongDate(c.rsvpDeadline)}</strong>
              </p>
            )}
          </Reveal>
          <Reveal delay={120} className="b-col">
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
              <p className="b-intro">La confirmation se fait depuis le lien personnel que vous avez reçu.</p>
            ) : (
              <div className="contacts">
                {(c.contacts ?? []).map((ct) => (
                  <a key={ct.phone} className="b-btn" href={`https://wa.me/${ct.phone}`} target="_blank" rel="noreferrer">
                    WhatsApp {ct.name}
                  </a>
                ))}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* Fin */}
      <footer className="b-sec b-closing">
        <FallingPetals count={8} seed={31} sprites={LEAVES} bokehRatio={0.2} className="b-leaves" />
        <Twinkles count={3} seed={17} />
        <div className="b-inner">
          <Reveal>
            <Art name="rings" className="b-closing-rings" />
            <p className="b-closing-text">{c.closing ?? 'Avec toute notre affection'}</p>
            <p className="b-names b-names-sm">{title}</p>
          </Reveal>
        </div>
        <p className="b-made-with">
          Invitation créée avec amour par <strong>Blessed Invite</strong>
        </p>
      </footer>
    </main>
  );
}
