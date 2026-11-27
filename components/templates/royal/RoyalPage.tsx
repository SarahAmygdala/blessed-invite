'use client';
import { useEffect, useRef, useState } from 'react';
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
import { eventTitle } from '@/lib/format';
import { useInvite, useInviteText } from '@/components/invite/InviteLang';
import { storyTitle } from '@/lib/i18n/invite';
import type { EventContent } from '@/lib/types';
import type { TemplateProps } from '../types';
import { realPhotos } from '@/lib/photos';
import './royal.css';

const IMG = '/templates/royal';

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

/** Initiales des prénoms (deux au plus) */
const initials = (hosts: string[]) => hosts.map((h) => h.trim().charAt(0).toUpperCase()).filter(Boolean).slice(0, 2);

/**
 * Monogramme royal : initiales en capitales décoratives dorées, la seconde décalée plus bas,
 * une esperluette en script entre les deux et un filet doré dessous.
 */
function Monogram({ hosts, className = '' }: { hosts: string[]; className?: string }) {
  const [a, b] = initials(hosts);
  return (
    <span className={`ry-mono ${className}`} aria-hidden="true">
      <span className="ry-mono-letters">
        <span className="ry-gold ry-mono-a">{a}</span>
        {b && (
          <>
            <span className="ry-gold ry-mono-amp">&amp;</span>
            <span className="ry-gold ry-mono-b">{b}</span>
          </>
        )}
      </span>
      <span className="ry-mono-rule" />
    </span>
  );
}

/** Séparateur : deux filets dorés et un diamant au centre */
const Divider = ({ className = '' }: { className?: string }) => (
  <span className={`ry-divider ${className}`} aria-hidden="true">
    <i />
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={`${IMG}/diamond-sm.webp`} alt="" />
    <i />
  </span>
);

/** Prénoms en capitales dorées, esperluette en script */
function Names({ hosts, className = '' }: { hosts: string[]; className?: string }) {
  return (
    <p className={`ry-names ${className}`}>
      {hosts.map((h, i) => (
        <span key={h + i}>
          {i > 0 && <span className="ry-gold ry-names-amp">&amp;</span>}
          <span className="ry-gold">{h}</span>
        </span>
      ))}
    </p>
  );
}

/** Compte à rebours : quatre écrins bleus à filet doré, chiffres dorés. Rendu vide côté serveur. */
function RoyalCountdown({ date }: { date: string }) {
  const { t } = useInviteText();
  const target = new Date(date).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (now !== null && target <= now) return <p className="countdown-done ry-gold">{t.today}</p>;
  const ms = now === null ? 0 : Math.max(0, target - now);
  const v = {
    jours: Math.floor(ms / 86400000),
    heures: Math.floor((ms / 3600000) % 24),
    minutes: Math.floor((ms / 60000) % 60),
    secondes: Math.floor((ms / 1000) % 60),
  };
  return (
    <div className="ry-cd" aria-label={t.countdownAria}>
      {(['jours', 'heures', 'minutes', 'secondes'] as const).map((k) => (
        <div key={k} className="ry-cd-cell ry-frame">
          <span key={now === null ? '-' : v[k]} className="ry-cd-num ry-gold">
            {now === null ? '--' : String(v[k]).padStart(2, '0')}
          </span>
          <span className="ry-cd-label">{t.countdown[k]}</span>
        </div>
      ))}
    </div>
  );
}

/**
 * Modèle « Royal » : bleu roi profond, filets et titres à la feuille d'or, diamants qui scintillent.
 * Enveloppe bleue à liseré doré scellée d'un diamant. Les sections vides sont masquées.
 * La variante « Chocolat » reprend tout le modèle avec une palette brun chocolat (voir chocolat/chocolat.css).
 */
export default function RoyalPage({ event, plan, guest, preview = false, variant }: TemplateProps & { variant?: 'chocolat' | 'onyx' }) {
  const { c, t, d, lang } = useInvite(event.content);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  const title = eventTitle(c.hosts);
  const deadlinePassed = c.rsvpDeadline ? new Date(c.rsvpDeadline).getTime() < Date.now() : false;
  const mapQuery = c.venue.mapQuery || `${c.venue.name}, ${c.venue.address}`;
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const photos = realPhotos(c.gallery);
  const heroPhoto = photos.find((p) => !p.toLowerCase().endsWith('.svg'));
  const storyPhoto = photos[1] ?? photos[0];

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
    <main className={`tpl-royal ${variant ? `is-${variant}` : ''}`}>
      <Envelope recipient={guest?.name} onOpen={startMusic} decoration={<></>} />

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

      {/* Accueil : la photo en plein écran, le monogramme doré et la date ; sans photo, velours bleu et cadre doré */}
      <section className={`ry-hero ${heroPhoto ? 'has-photo' : ''}`}>
        {heroPhoto && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="ry-hero-blur" src={heroPhoto} alt="" aria-hidden="true" />
            <FocusImg className="ry-hero-img" src={heroPhoto} focus={c.photoFocus?.[heroPhoto]} anchor={[0.5, 0.35]} fallback="50% 25%" aria-hidden="true" fetchPriority="high" />
          </>
        )}
        <span className="ry-hero-veil" aria-hidden="true" />
        {/* Coins Art déco dorés */}
        <span className="ry-deco ry-deco-tl" aria-hidden="true" />
        <span className="ry-deco ry-deco-tr" aria-hidden="true" />
        <span className="ry-deco ry-deco-bl" aria-hidden="true" />
        <span className="ry-deco ry-deco-br" aria-hidden="true" />
        <h1 className="sr-only">{title}</h1>
        <div className="ry-hero-inner">
          {/* Cœur doré tracé à la plume (texture d'or en motif), puis il bat doucement */}
          <svg className="ry-heart" viewBox="0 0 48 44" aria-hidden="true">
            <defs>
              <pattern id="ry-gold-pat" patternUnits="userSpaceOnUse" width="60" height="95">
                <image href="/templates/royal/gold.jpg" width="60" height="95" preserveAspectRatio="xMidYMid slice" />
              </pattern>
            </defs>
            <path
              className="ry-heart-fill"
              d="M24 40C24 40 4 27 4 14.5 4 8 9 3.5 15 3.5c4 0 7 2.5 9 5.5 2-3 5-5.5 9-5.5 6 0 11 4.5 11 11C44 27 24 40 24 40Z"
            />
            <path
              className="ry-heart-line"
              pathLength={1}
              d="M24 40C24 40 4 27 4 14.5 4 8 9 3.5 15 3.5c4 0 7 2.5 9 5.5 2-3 5-5.5 9-5.5 6 0 11 4.5 11 11C44 27 24 40 24 40Z"
            />
          </svg>
          <Monogram hosts={c.hosts} className="ry-in" />
          {!heroPhoto && <Names hosts={c.hosts} className="ry-in ry-hero-names" />}
          {c.headline && (
            <p className="ry-hero-headline ry-in" style={{ '--i': 0.5 } as React.CSSProperties}>
              {c.headline}
            </p>
          )}
          <p className="ry-hero-date ry-gold ry-in" style={{ '--i': 1 } as React.CSSProperties}>
            {d.dots(c.date)}
          </p>
          {c.city && (
            <p className="ry-label ry-in" style={{ '--i': 2 } as React.CSSProperties}>
              {c.city}
            </p>
          )}
          <a className="ry-scroll ry-in" href="#ry-faire-part" style={{ '--i': 3 } as React.CSSProperties}>
            <span>{t.discover}</span>
            <i aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* Faire-part : carte de velours bleu, double cadre doré, diamants aux coins */}
      <section className="ry-sec ry-announce" id="ry-faire-part">
        <div className="ry-inner">
          <Reveal>
            <div className="ry-card ry-frame ry-frame-double">
              <span className="ry-corner ry-corner-tl" aria-hidden="true" />
              <span className="ry-corner ry-corner-tr" aria-hidden="true" />
              <span className="ry-corner ry-corner-bl" aria-hidden="true" />
              <span className="ry-corner ry-corner-br" aria-hidden="true" />
              <Names hosts={c.hosts} />
              {c.headline && <p className="ry-headline">{c.headline}</p>}
              {c.hostsFull?.some(Boolean) && <p className="ry-fullnames">{c.hostsFull.filter(Boolean).join('  &  ')}</p>}
              <Divider />
              <p className="ry-date-long ry-gold">{d.long(c.date)}</p>
              <p className="ry-label">
                {t.at} {d.time(c.date)}
              </p>
              <p className="ry-venue">{c.venue.name}</p>
              <a className="ry-address" href={mapsLink} target="_blank" rel="noreferrer">
                {c.venue.address}
              </a>
              {c.intro && <p className="ry-intro">{c.intro}</p>}
              {c.quote?.text && (
                <div className="ry-quote">
                  <Quote text={c.quote.text} author={c.quote.author} />
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Compte à rebours */}
      <section className="ry-sec ry-deep ry-countdown-sec">
        <div className="ry-inner">
          <Reveal>
            <p className="ry-label">{t.bigDayNear}</p>
            <h2 className="ry-title ry-gold">{t.countdownLeft}</h2>
            <Divider />
            <RoyalCountdown date={c.date} />
            <p className="ry-cd-when">
              {d.long(c.date)} · {t.at} {d.time(c.date)}
            </p>
            <a className="ry-btn" href={calendarUrl(c)} target="_blank" rel="noreferrer">
              {t.addToCalendar}
            </a>
          </Reveal>
        </div>
      </section>

      {/* Photos : trois tirages en éventail, liseré doré */}
      {photos.length > 0 && (
        <section className="ry-sec section-photos">
          <div className="ry-inner">
            <Reveal>
              <h2 className="ry-title ry-gold">{t.moments(c.hosts.length > 1)}</h2>
              <Divider />
            </Reveal>
            <Gallery photos={photos} focus={c.photoFocus} />
          </div>
        </section>
      )}

      {/* Familles */}
      {c.family && c.family.length > 0 && (
        <section className="ry-sec ry-deep">
          <div className="ry-inner">
            <Reveal>
              <h2 className="ry-title ry-gold">{t.families(c.hosts.length > 1)}</h2>
              <Divider />
            </Reveal>
            <Family members={c.family} />
          </div>
        </section>
      )}

      {/* Histoire : une photo à gauche, le récit à droite */}
      {c.story && c.story.length > 0 && (
        <section className={`ry-sec ry-story-sec ${storyPhoto ? 'has-photo' : ''}`}>
          <div className="ry-inner">
            <Reveal>
              <h2 className="ry-title ry-gold">{storyTitle(event.type, c.hosts, lang)}</h2>
              <Divider />
            </Reveal>
            <div className="ry-story">
              {storyPhoto && (
                <Reveal className="ry-story-photo ry-frame">
                  <FocusImg src={storyPhoto} focus={c.photoFocus?.[storyPhoto]} anchor={[0.5, 0.35]} fallback="50% 25%" aria-hidden="true" />
                </Reveal>
              )}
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
          </div>
        </section>
      )}

      {/* Programme : un fil d'or vertical, chaque étape dans un losange doré, en alternance */}
      {c.program.length > 0 && (
        <section className="ry-sec ry-deep ry-program-sec">
          <div className="ry-inner">
            <Reveal className="ry-program-panel ry-frame ry-frame-double">
              <Monogram hosts={c.hosts} className="ry-mono-sm" />
              <h2 className="ry-title ry-gold">{t.theProgram}</h2>
              <ol className="ry-program">
                {c.program.map((p, i) => (
                  <li key={`${p.time}-${p.title}-${i}`} className={`ry-step ${i % 2 ? 'is-right' : 'is-left'}`} style={{ '--i': i } as React.CSSProperties}>
                    <span className="ry-step-gem" aria-hidden="true">
                      <span>{p.icon ? <ProgramIcon name={p.icon} size={18} strokeWidth={1.4} /> : null}</span>
                    </span>
                    <div className="ry-step-text">
                      <span className="ry-step-time ry-gold">{p.time}</span>
                      <span className="ry-step-title">{p.title}</span>
                      {p.place && <span className="ry-step-place">{p.place}</span>}
                      {p.description && <span className="ry-step-desc">{p.description}</span>}
                    </div>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </section>
      )}

      {/* Lieu */}
      <section className="ry-sec ry-venue-sec">
        <div className="ry-inner">
          <Reveal>
            <h2 className="ry-title ry-gold">{t.venue}</h2>
            <Divider />
            <p className="ry-venue ry-venue-lg">{c.venue.name}</p>
            <p className="ry-muted">{c.venue.address}</p>
            <p className="ry-muted">
              {t.from} {d.time(c.date)}
            </p>
          </Reveal>
          <Reveal delay={150}>
            <div className="ry-map ry-frame">
              <span className="ry-corner ry-corner-tl" aria-hidden="true" />
              <span className="ry-corner ry-corner-tr" aria-hidden="true" />
              <span className="ry-corner ry-corner-bl" aria-hidden="true" />
              <span className="ry-corner ry-corner-br" aria-hidden="true" />
              <iframe title={`${t.map} : ${c.venue.name}`} src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=14&output=embed`} loading="eager" referrerPolicy="no-referrer-when-downgrade" />
            </div>
            <a className="ry-btn" href={mapsLink} target="_blank" rel="noreferrer">
              {t.directions}
            </a>
          </Reveal>
        </div>
      </section>

      {/* Dress code */}
      {c.dressCode && (
        <section className="ry-sec ry-deep section-dress">
          <div className="ry-inner">
            <Reveal>
              <div className="ry-card ry-frame">
                <p className="ry-label">{t.dressWanted}</p>
                <h2 className="ry-title ry-gold">{t.dressCode}</h2>
                <DressCode text={c.dressCode.text} colors={c.dressCode.colors} photos={c.dressCode.photos} focus={c.photoFocus} />
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* Cadeaux */}
      {c.gifts && (
        <section className="ry-sec">
          <div className="ry-inner">
            <Reveal>
              <div className="ry-gift ry-frame">
                <span className="ry-corner ry-corner-tl" aria-hidden="true" />
                <span className="ry-corner ry-corner-tr" aria-hidden="true" />
                <span className="ry-corner ry-corner-bl" aria-hidden="true" />
                <span className="ry-corner ry-corner-br" aria-hidden="true" />
                <h2 className="ry-title ry-gold">{t.gifts}</h2>
                <Divider />
                <p className="ry-intro">{c.gifts.text}</p>
                {c.gifts.details && <p className="gift-details">{c.gifts.details}</p>}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* RSVP */}
      <section className="ry-sec ry-deep ry-rsvp-sec" id="rsvp">
        <div className="ry-inner">
          <Reveal>
            <h2 className="ry-title ry-gold">{plan.rsvp ? t.rsvpLong : t.question}</h2>
            <Divider />
            {c.rsvpDeadline && plan.rsvp && (
              <p className="ry-muted">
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
                />
              </>
            ) : plan.rsvp ? (
              <p className="ry-intro">{t.rsvpViaLink}</p>
            ) : (
              <div className="contacts">
                {(c.contacts ?? []).map((ct) => (
                  <a key={ct.phone} className="ry-btn" href={`https://wa.me/${ct.phone}`} target="_blank" rel="noreferrer">
                    WhatsApp {ct.name}
                  </a>
                ))}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* Fin */}
      <footer className="ry-sec ry-closing">
        <div className="ry-inner">
          <Reveal>
            <div className="ry-closing-mono">
              <span className="ry-rays" aria-hidden="true" />
              <Monogram hosts={c.hosts} />
            </div>
            <p className="ry-closing-text">{c.closing ?? t.closing}</p>
            <Names hosts={c.hosts} className="ry-names-sm" />
            <p className="ry-label">
              {d.dots(c.date)}
              {c.city ? ` · ${c.city}` : ''}
            </p>
          </Reveal>
        </div>
        <p className="ry-made-with">
          {t.madeWith} <strong>Blessed Invite</strong>
        </p>
      </footer>
    </main>
  );
}
