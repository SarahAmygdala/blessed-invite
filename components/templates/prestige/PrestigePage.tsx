'use client';
import { useEffect, useRef, useState } from 'react';
import Envelope from '@/components/invite/Envelope';
import Reveal from '@/components/invite/Reveal';
import RsvpForm from '@/components/invite/RsvpForm';
import DressCode from '@/components/invite/DressCode';
import Quote from '@/components/invite/Quote';
import Family from '@/components/invite/Family';
import SeeMore from '@/components/invite/SeeMore';
import FocusImg from '@/components/invite/FocusImg';
import ProgramIcon from '@/components/invite/ProgramIcon';
import { eventTitle } from '@/lib/format';
import { useInvite, useInviteText } from '@/components/invite/InviteLang';
import { storyTitle } from '@/lib/i18n/invite';
import type { EventContent } from '@/lib/types';
import type { TemplateProps } from '../types';
import { realPhotos } from '@/lib/photos';
import './prestige.css';

const IMG = '/templates/prestige';

/** Lien « Ajouter à Google Agenda » (6 h de durée) */
function calendarUrl(c: EventContent) {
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

/** Générateur pseudo-aléatoire : mêmes positions côté serveur et navigateur */
function seeded(seed: number) {
  let a = seed * 9301;
  return () => (a = (a * 9301 + 49297) % 233280) / 233280;
}

/** Paillettes dorées qui scintillent */
function Glitter({ count = 26, seed = 3 }: { count?: number; seed?: number }) {
  const rnd = seeded(seed);
  return (
    <span className="pz-glitter" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          style={
            {
              left: `${(rnd() * 100).toFixed(1)}%`,
              top: `${(rnd() * 100).toFixed(1)}%`,
              '--s': `${(2 + rnd() * 4).toFixed(1)}px`,
              '--d': `${(2 + rnd() * 3).toFixed(1)}s`,
              '--delay': `-${(rnd() * 4).toFixed(1)}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </span>
  );
}

/** Confettis dorés et bleus : jaillissent à l'ouverture de l'enveloppe, puis retombent */
function Confetti({ count = 46, seed = 7, className = '' }: { count?: number; seed?: number; className?: string }) {
  const rnd = seeded(seed);
  return (
    <span className={`pz-confetti ${className}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          className={i % 3 === 0 ? 'is-blue' : i % 3 === 1 ? 'is-gold' : 'is-light'}
          style={
            {
              '--x': `${Math.round((rnd() - 0.5) * 120)}vw`,
              '--y': `${Math.round(-30 - rnd() * 60)}vh`,
              '--r': `${Math.round(rnd() * 720 - 360)}deg`,
              '--w': `${(5 + rnd() * 7).toFixed(1)}px`,
              '--delay': `${(rnd() * 0.25).toFixed(2)}s`,
              '--dur': `${(2.2 + rnd() * 1.4).toFixed(2)}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </span>
  );
}

/**
 * Compte à rebours « tableau de soirée » : chaque chiffre sur une palette noire qui bascule (afficheur à volets),
 * chiffres dorés. Rendu vide côté serveur (évite un écart d'heure à l'hydratation).
 */
function FlapCountdown({ date }: { date: string }) {
  const { t } = useInviteText();
  const target = new Date(date).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  // Jour J : le tableau laisse place au gâteau aux bougies allumées et à « C'est aujourd'hui »
  if (now !== null && target <= now)
    return (
      <div className="pz-today">
        <div className="pz-cake pz-today-cake">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${IMG}/cake.webp`} alt="" aria-hidden="true" />
          <span className="pz-flame pz-flame-1" aria-hidden="true" />
          <span className="pz-flame pz-flame-2" aria-hidden="true" />
          <span className="pz-flame pz-flame-3" aria-hidden="true" />
        </div>
        <p className="pz-done pz-gold">{t.today}</p>
        <Confetti count={40} seed={17} className="is-rain" />
      </div>
    );
  const ms = now === null ? 0 : Math.max(0, target - now);
  const v = {
    jours: Math.floor(ms / 86400000),
    heures: Math.floor((ms / 3600000) % 24),
    minutes: Math.floor((ms / 60000) % 60),
    secondes: Math.floor((ms / 1000) % 60),
  };
  return (
    <div className="pz-board" aria-label={t.countdownAria}>
      {(['jours', 'heures', 'minutes', 'secondes'] as const).map((k) => {
        const digits = now === null ? '--' : String(v[k]).padStart(2, '0');
        return (
          <div key={k} className="pz-board-group">
            <div className="pz-board-digits">
              {digits.split('').map((ch, i) => (
                <span key={`${i}-${ch}`} className="pz-flap">
                  <span>{ch}</span>
                </span>
              ))}
            </div>
            <span className="pz-board-label">{t.countdown[k]}</span>
          </div>
        );
      })}
    </div>
  );
}

/** Durée d'affichage de chaque photo du diaporama (ms) */
const REEL_STEP = 5000;

/**
 * Diaporama plein écran façon vidéo : les photos s'enchaînent en fondu, chacune avec un lent mouvement de caméra
 * (zoom et léger travelling, sens alterné), des barres de progression en haut comme les « stories ».
 * Il démarre quand la section arrive à l'écran ; toucher la moitié droite ou gauche avance ou recule.
 * Sur grand écran, une photo en portrait reste entière, sur la même photo floutée.
 */
function PhotoReel({ photos, focus, title, caption }: { photos: string[]; focus?: Record<string, string>; title: string; caption: string }) {
  const { t } = useInviteText();
  const ref = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const [running, setRunning] = useState(false);
  /** Change à chaque passage : relance l'animation de la photo et de sa barre */
  const [tick, setTick] = useState(0);

  // Démarre (et reprend) quand la section est visible, s'arrête sinon
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setRunning(e.isIntersecting), { threshold: 0.45 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!running || photos.length < 2) return;
    const id = setTimeout(() => {
      setIndex((i) => (i + 1) % photos.length);
      setTick((k) => k + 1);
    }, REEL_STEP);
    return () => clearTimeout(id);
  }, [running, index, tick, photos.length]);

  const go = (step: number) => {
    setIndex((i) => (i + step + photos.length) % photos.length);
    setTick((k) => k + 1);
  };

  return (
    <section ref={ref} className={`pz-reel ${running ? 'is-running' : ''}`} style={{ '--step': `${REEL_STEP}ms` } as React.CSSProperties}>
      {photos.map((src, i) => (
        <div key={src} className={`pz-reel-slide ${i === index ? 'is-on' : ''} ${i % 2 ? 'is-alt' : ''}`} aria-hidden={i !== index}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="pz-reel-blur" src={src} alt="" aria-hidden="true" />
          <FocusImg key={i === index ? `on-${tick}` : 'off'} className="pz-reel-img" src={src} focus={focus?.[src]} anchor={[0.5, 0.38]} fallback="50% 28%" alt="" />
        </div>
      ))}
      <span className="pz-reel-veil" aria-hidden="true" />
      <div className="pz-reel-bars" aria-hidden="true">
        {photos.map((src, i) => (
          <span key={src} className={i < index ? 'is-done' : i === index ? 'is-on' : ''}>
            <i key={i === index ? `on-${tick}` : 'off'} />
          </span>
        ))}
      </div>
      <h2 className="pz-reel-title">{title}</h2>
      <p className="pz-reel-caption pz-gold">{caption}</p>
      <p className="pz-reel-count">
        {String(index + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
      </p>
      {photos.length > 1 && (
        <>
          <button type="button" className="pz-reel-nav pz-reel-prev" onClick={() => go(-1)} aria-label={t.prevPhoto} />
          <button type="button" className="pz-reel-nav pz-reel-next" onClick={() => go(1)} aria-label={t.nextPhoto} />
        </>
      )}
    </section>
  );
}

/**
 * Modèle « Prestige » (anniversaire) : soirée chic et festive en bleu nuit et or.
 * Enveloppe ornementée au cachet de cire qui se brise sous une pluie de confettis, pass VIP suspendu sous les projecteurs
 * (l'âge n'est jamais mis en avant), le gâteau dont les bougies s'allument et la date en bloc de carton d'invitation, compte à rebours façon
 * tableau d'affichage, programme en tickets de soirée, photos en diaporama plein écran façon vidéo. Les sections vides sont masquées.
 */
export default function PrestigePage({ event, plan, guest, preview = false }: TemplateProps) {
  const { c, t, d, lang } = useInvite(event.content);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  /** Réponse de l'invité, mise à jour dès qu'il répond (le dos du pass affiche alors son QR) */
  const [answer, setAnswer] = useState(guest?.status ?? 'pending');
  const [seats, setSeats] = useState(guest ? guest.seatsConfirmed || guest.maxSeats : 0);
  /** Chaque « oui » déclenche une nouvelle pluie de confettis */
  const [burst, setBurst] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const canFlip = !!guest && plan.qrTicket;
  function onAnswered(status: string, n: number) {
    setAnswer(status as typeof answer);
    setSeats(n);
    if (status === 'yes') setBurst((b) => b + 1);
  }

  const title = eventTitle(c.hosts);
  const name = c.hosts.join(' & ');
  const deadlinePassed = c.rsvpDeadline ? new Date(c.rsvpDeadline).getTime() < Date.now() : false;
  const mapQuery = c.venue.mapQuery || `${c.venue.name}, ${c.venue.address}`;
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const photos = realPhotos(c.gallery);
  const heroPhoto = photos.find((p) => !p.toLowerCase().endsWith('.svg'));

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
    <main className="tpl-prestige">
      <Envelope recipient={guest?.name} onOpen={startMusic} decoration={<Confetti />} />
      {/* Pluie de confettis quand l'invité répond « oui » */}
      {burst > 0 && (
        <div key={burst} className="pz-celebrate" aria-hidden="true">
          <Confetti count={70} seed={burst + 5} className="is-fire" />
        </div>
      )}

      {c.musicUrl && (
        <>
          <audio ref={audioRef} src={c.musicUrl} loop preload="auto" />
          <button className={`music-btn ${playing ? 'is-playing' : ''}`} onClick={toggleMusic} title={c.musicTitle} aria-label={playing ? t.musicOff : t.musicOn}>
            <span />
            <span />
            <span />
          </button>
        </>
      )}

      {/* Accueil : un pass VIP de soirée, suspendu à un cordon doré, qui se balance sous les projecteurs.
          L'âge n'y figure pas (il n'apparaît que si le client l'écrit dans son titre). */}
      <section className="pz-stage">
        <span className="pz-beam pz-beam-1" aria-hidden="true" />
        <span className="pz-beam pz-beam-2" aria-hidden="true" />
        <span className="pz-beam pz-beam-3" aria-hidden="true" />
        <Glitter count={26} seed={4} />
        <h1 className="sr-only">{title}</h1>
        <div className="pz-pass-wrap">
          <span className="pz-lanyard" aria-hidden="true" />
          <div
            className={`pz-pass-card ${flipped ? 'is-flipped' : ''} ${canFlip ? 'can-flip' : ''}`}
            onClick={canFlip ? () => setFlipped((v) => !v) : undefined}
            onKeyDown={canFlip ? (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setFlipped((v) => !v)) : undefined}
            role={canFlip ? 'button' : undefined}
            tabIndex={canFlip ? 0 : undefined}
            aria-label={canFlip ? t.pass.flip : undefined}
          >
            {/* Recto : la photo, le prénom fêté, puis le nom de l'invité */}
            <div className="pz-pass pz-pass-front">
              <span className="pz-pass-slot" aria-hidden="true" />
              <span className="pz-pass-vip">VIP</span>
              <div className="pz-pass-photo">
                {heroPhoto ? (
                  <FocusImg src={heroPhoto} focus={c.photoFocus?.[heroPhoto]} anchor={[0.5, 0.38]} fallback="50% 25%" aria-hidden="true" fetchPriority="high" />
                ) : (
                  <span className="pz-pass-initial pz-gold" aria-hidden="true">
                    {c.hosts[0]?.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <p className="pz-pass-name pz-gold">{name}</p>
              {c.headline && <p className="pz-pass-headline">{c.headline}</p>}
              {guest && (
                <div className="pz-pass-guest">
                  <span>{t.pass.access}</span>
                  <strong>{guest.name}</strong>
                </div>
              )}
              <div className="pz-pass-info">
                <span>{d.dots(c.date)}</span>
                <span>{d.time(c.date)}</span>
                {c.city && <span>{c.city}</span>}
              </div>
              {canFlip && <span className="pz-pass-hint">{t.pass.flip}</span>}
              <span className="pz-pass-foil" aria-hidden="true" />
            </div>
            {/* Verso : le QR d'entrée une fois la présence confirmée */}
            {canFlip && guest && (
              <div className="pz-pass pz-pass-back" aria-hidden={!flipped}>
                <span className="pz-pass-slot" aria-hidden="true" />
                <p className="pz-pass-kicker">{t.ticket.kicker}</p>
                {answer === 'yes' ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="pz-pass-qr" src={`/api/billet/${guest.token}/qr?s=${seats}`} alt={t.ticket.qrAlt(guest.name)} width={200} height={200} />
                    <p className="pz-pass-guestname pz-gold">{guest.name}</p>
                    <p className="pz-pass-seats">
                      {t.ticket.admits(seats)[0]} <strong>{seats}</strong> {t.ticket.admits(seats)[1]}
                    </p>
                    {plan.tables && guest.table && <p className="pz-pass-table">{guest.table}</p>}
                  </>
                ) : (
                  <>
                    <span className="pz-pass-lock" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="5" y="10.5" width="14" height="10" rx="2" />
                        <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
                      </svg>
                    </span>
                    <p className="pz-pass-guestname pz-gold">{guest.name}</p>
                    <p className="pz-pass-confirm">{t.pass.confirmFirst}</p>
                    <a className="pz-btn" href="#rsvp" onClick={(e) => e.stopPropagation()}>
                      {t.rsvpShort}
                    </a>
                  </>
                )}
                <span className="pz-pass-hint">{t.pass.back}</span>
                <span className="pz-pass-foil" aria-hidden="true" />
              </div>
            )}
          </div>
        </div>
        <a className="pz-scroll pz-stage-scroll pz-in" href="#pz-jour" style={{ '--i': 3 } as React.CSSProperties}>
          <span>{t.discover}</span>
          <i aria-hidden="true" />
        </a>
      </section>

      {/* Le grand jour : le gâteau aux bougies allumées dans un halo doré, puis le mot d'invitation (date et lieu : sur le pass et dans « Le lieu ») */}
      <section className="pz-sec pz-day" id="pz-jour">
        <Glitter count={18} seed={8} />
        <div className="pz-inner">
          <Reveal className="pz-cake-stage">
            <span className="pz-halo" aria-hidden="true" />
            <div className="pz-cake">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${IMG}/cake.webp`} alt="" aria-hidden="true" />
              <span className="pz-flame pz-flame-1" aria-hidden="true" />
              <span className="pz-flame pz-flame-2" aria-hidden="true" />
              <span className="pz-flame pz-flame-3" aria-hidden="true" />
            </div>
          </Reveal>
          <Reveal className="pz-details">
            {c.hostsFull?.some(Boolean) && <p className="pz-fullnames">{c.hostsFull.filter(Boolean).join('  &  ')}</p>}
            {c.intro && <p className="pz-intro pz-intro-lead">{c.intro}</p>}
            {c.quote?.text && (
              <div className="pz-quote">
                <Quote text={c.quote.text} author={c.quote.author} />
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* Compte à rebours : tableau d'affichage */}
      <section className="pz-sec pz-dark pz-countdown-sec">
        <div className="pz-inner">
          <Reveal>
            <p className="pz-kicker">{t.bigDayNear}</p>
            <h2 className="pz-title">{t.countdownLeft}</h2>
            <FlapCountdown date={c.date} />
            <a className="pz-btn" href={calendarUrl(c)} target="_blank" rel="noreferrer">
              {t.addToCalendar}
            </a>
          </Reveal>
        </div>
      </section>

      {/* Photos : diaporama plein écran qui défile comme une vidéo */}
      {photos.length > 0 && <PhotoReel photos={photos} focus={c.photoFocus} title={t.moments(c.hosts.length > 1)} caption={name} />}

      {/* Famille */}
      {c.family && c.family.length > 0 && (
        <section className="pz-sec pz-dark">
          <div className="pz-inner">
            <Reveal>
              <h2 className="pz-title">{t.families(c.hosts.length > 1)}</h2>
            </Reveal>
            <Family members={c.family} />
          </div>
        </section>
      )}

      {/* Histoire */}
      {c.story && c.story.length > 0 && (
        <section className="pz-sec">
          <div className="pz-inner">
            <Reveal>
              <h2 className="pz-title">{storyTitle(event.type, c.hosts, lang)}</h2>
            </Reveal>
            <SeeMore maxHeight={460}>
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

      {/* Programme : des tickets de soirée */}
      {c.program.length > 0 && (
        <section className="pz-sec pz-dark pz-program-sec">
          <Glitter count={14} seed={11} />
          <div className="pz-inner">
            <Reveal>
              <p className="pz-kicker">{t.programSub(c.hosts.length > 1)}</p>
              <h2 className="pz-title">{t.theProgram}</h2>
            </Reveal>
            <ol className="pz-tickets">
              {c.program.map((p, i) => (
                <Reveal key={`${p.time}-${p.title}-${i}`} delay={i * 110} className="pz-ticket">
                  <span className="pz-ticket-stub">
                    <span className="pz-ticket-time pz-gold">{p.time}</span>
                    {p.icon && (
                      <span className="pz-ticket-icon" aria-hidden="true">
                        <ProgramIcon name={p.icon} size={18} strokeWidth={1.5} />
                      </span>
                    )}
                  </span>
                  <span className="pz-ticket-body">
                    <span className="pz-ticket-title">{p.title}</span>
                    {p.place && <span className="pz-ticket-place">{p.place}</span>}
                    {p.description && <span className="pz-ticket-desc">{p.description}</span>}
                  </span>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Lieu */}
      <section className="pz-sec pz-venue-sec">
        <div className="pz-inner">
          <Reveal>
            <h2 className="pz-title">{t.venue}</h2>
            <p className="pz-venue pz-venue-lg">{c.venue.name}</p>
            <p className="pz-muted">{c.venue.address}</p>
            <p className="pz-muted">
              {t.from} {d.time(c.date)}
            </p>
          </Reveal>
          <Reveal delay={150}>
            <div className="pz-map">
              <iframe title={`${t.map} : ${c.venue.name}`} src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=14&output=embed`} loading="eager" referrerPolicy="no-referrer-when-downgrade" />
            </div>
            <a className="pz-btn" href={mapsLink} target="_blank" rel="noreferrer">
              {t.directions}
            </a>
          </Reveal>
        </div>
      </section>

      {/* Tenue */}
      {c.dressCode && (
        <section className="pz-sec pz-light section-dress">
          <div className="pz-inner">
            <Reveal>
              <p className="pz-kicker">{t.dressWanted}</p>
              <h2 className="pz-title">{t.dressCode}</h2>
              <DressCode text={c.dressCode.text} colors={c.dressCode.colors} photos={c.dressCode.photos} fabrics={c.dressCode.fabrics} focus={c.photoFocus} />
            </Reveal>
          </div>
        </section>
      )}

      {/* Cadeaux */}
      {c.gifts && (
        <section className="pz-sec pz-light">
          <div className="pz-inner">
            <Reveal className="pz-gift">
              <h2 className="pz-title">{t.gifts}</h2>
              <p className="pz-intro">{c.gifts.text}</p>
              {c.gifts.details && <p className="gift-details">{c.gifts.details}</p>}
            </Reveal>
          </div>
        </section>
      )}

      {/* RSVP */}
      <section className="pz-sec pz-dark pz-rsvp-sec" id="rsvp">
        <div className="pz-inner">
          <Reveal>
            <h2 className="pz-title">{plan.rsvp ? t.rsvpLong : t.question}</h2>
            {c.rsvpDeadline && plan.rsvp && (
              <p className="pz-muted">
                {t.before} {d.long(c.rsvpDeadline)}
              </p>
            )}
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
                deadlineLabel={c.rsvpDeadline ? d.long(c.rsvpDeadline) : undefined}
                ticketEnabled={plan.qrTicket}
                table={plan.tables ? guest.table : undefined}
                onAnswered={onAnswered}
              />
            ) : plan.rsvp && preview ? (
              <>
                <p className="rsvp-preview-note">{t.previewNote}</p>
                <RsvpForm
                  token="APERCU"
                  guestName={t.exampleGuest}
                  maxSeats={2}
                  initialStatus="pending"
                  initialSeats={0}
                  deadlinePassed={false}
                  deadlineLabel={c.rsvpDeadline ? d.long(c.rsvpDeadline) : undefined}
                  ticketEnabled={plan.qrTicket}
                  preview
                  onAnswered={onAnswered}
                />
              </>
            ) : plan.rsvp ? (
              <p className="pz-intro">{t.rsvpViaLink}</p>
            ) : (
              <div className="contacts">
                {(c.contacts ?? []).map((ct) => (
                  <a key={ct.phone} className="pz-btn" href={`https://wa.me/${ct.phone}`} target="_blank" rel="noreferrer">
                    WhatsApp {ct.name}
                  </a>
                ))}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* Fin : l'anneau doré couronné, le mot de la fin dedans */}
      <footer className="pz-sec pz-closing">
        <Glitter count={22} seed={13} />
        <div className="pz-inner">
          <Reveal>
            <div className="pz-medallion">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="pz-medallion-ring" src={`${IMG}/ring.webp`} alt="" aria-hidden="true" />
              <div className="pz-medallion-text">
                <p className="pz-closing-text">{c.closing ?? t.closing}</p>
                <p className="pz-closing-name pz-gold">{name}</p>
                <p className="pz-closing-date">{d.dots(c.date)}</p>
              </div>
            </div>
          </Reveal>
        </div>
        <p className="pz-made-with">
          {t.madeWith} <strong>Blessed Invite</strong>
        </p>
      </footer>
    </main>
  );
}
