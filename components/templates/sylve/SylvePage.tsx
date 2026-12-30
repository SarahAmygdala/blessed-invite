'use client';
import { useEffect, useRef, useState } from 'react';
import Envelope from '@/components/invite/Envelope';
import Reveal from '@/components/invite/Reveal';
import RsvpForm from '@/components/invite/RsvpForm';
import FocusImg from '@/components/invite/FocusImg';
import { isOutfit, Outfits, swatchStyle } from '@/components/invite/DressCode';
import { eventTitle } from '@/lib/format';
import { useInvite, useInviteText } from '@/components/invite/InviteLang';
import { storyTitle } from '@/lib/i18n/invite';
import type { EventContent } from '@/lib/types';
import type { TemplateProps } from '../types';
import { realPhotos } from '@/lib/photos';
import './sylve.css';

/**
 * Modèle « Sylve » (affiché « Evergreen ») — mariage vert forêt et ivoire.
 * Enveloppe de papier vert gaufrée d'un monogramme, photo pleine page coupée en arc,
 * grandes arches vertes, capitales droites (Bellefair) et écriture à la plume (MonteCarlo).
 */

/** Lien « Ajouter à Google Agenda » (6 h de durée) */
function calendarUrl(c: EventContent) {
  const start = new Date(c.date);
  const end = new Date(start.getTime() + 6 * 3600 * 1000);
  const f = (x: Date) => x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${eventTitle(c.hosts)}${c.headline ? ` — ${c.headline}` : ''}`,
    dates: `${f(start)}/${f(end)}`,
    location: `${c.venue.name}, ${c.venue.address}`,
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}
const mapsSearch = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

/** Pavillon au trait : la silhouette d'une maison de réception (illustration originale) */
function Pavilion() {
  return (
    <svg className="sy-pavilion" viewBox="0 0 160 70" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path pathLength={1} d="M6 64h148M14 64V34h132v30M8 34h144M20 34l60-22 60 22" />
      <path pathLength={1} d="M28 64V42M44 64V42M60 64V42M100 64V42M116 64V42M132 64V42M70 64V46a10 10 0 0 1 20 0v18" />
      <path pathLength={1} d="M80 12V5M76 7h8M26 40h108" opacity=".7" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 20l1.2-3.6A8.5 8.5 0 1 1 8 19.1z" />
      <path d="M9 8.6c0 3.4 3 6.4 6.4 6.4l1-1.6-2-1-1 .9a5 5 0 0 1-2.7-2.7l.9-1-1-2z" />
    </svg>
  );
}

/** Générateur pseudo-aléatoire : mêmes positions côté serveur et navigateur */
function seeded(seed: number) {
  let v = seed;
  return () => {
    v = (v * 9301 + 49297) % 233280;
    return v / 233280;
  };
}

/** Un mot découpé en lettres qui montent l'une après l'autre */
function Letters({ text, start = 0 }: { text: string; start?: number }) {
  return (
    <>
      {Array.from(text).map((ch, i) => (
        <span key={i} className="sy-l" style={{ '--l': start + i } as React.CSSProperties}>
          {ch === ' ' ? '\u00a0' : ch}
        </span>
      ))}
    </>
  );
}

/** Feuilles pâles qui tombent en tournoyant (une seule pluie quand « once ») */
function Leaves({ count = 14, seed = 3, className = '', once = false }: { count?: number; seed?: number; className?: string; once?: boolean }) {
  const r = seeded(seed);
  return (
    <span className={`sy-leaves ${once ? 'is-once' : ''} ${className}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          style={
            {
              '--x': `${(r() * 100).toFixed(1)}%`,
              '--s': `${(9 + r() * 14).toFixed(0)}px`,
              '--d': `${(once ? 2.8 + r() * 2.2 : 11 + r() * 10).toFixed(1)}s`,
              '--dl': `${(once ? r() * 1.2 : -r() * 20).toFixed(1)}s`,
              '--sw': `${((r() - 0.5) * 140).toFixed(0)}px`,
              '--r': `${(r() * 720 - 360).toFixed(0)}deg`,
              '--o': (0.35 + r() * 0.5).toFixed(2),
            } as React.CSSProperties
          }
        />
      ))}
    </span>
  );
}

/** Fil fin en haut de l'écran : avance avec la lecture */
function ReadingThread() {
  useEffect(() => {
    let raf = 0;
    const set = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      document.documentElement.style.setProperty('--sy-read', String(max > 0 ? Math.min(1, window.scrollY / max) : 0));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(set);
    };
    set();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
      cancelAnimationFrame(raf);
    };
  }, []);
  return <span className="sy-thread" aria-hidden="true" />;
}

/** Compte à rebours sobre : quatre chiffres posés sur la photo */
function Countdown({ date }: { date: string }) {
  const { t } = useInviteText();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const target = new Date(date).getTime();
  if (now !== null && target <= now) return <p className="sy-today">{t.today}</p>;
  const diff = Math.max(0, target - (now ?? 0));
  const units = [
    { v: Math.floor(diff / 86400000), l: t.countdown.jours },
    { v: Math.floor(diff / 3600000) % 24, l: t.countdown.heures },
    { v: Math.floor(diff / 60000) % 60, l: t.countdown.minutes },
    { v: Math.floor(diff / 1000) % 60, l: t.countdown.secondes },
  ];
  return (
    <div className="sy-cd" role="timer" aria-label={t.countdownAria}>
      {units.map((u) => (
        <div key={u.l} className="sy-cd-unit">
          <span key={now === null ? 'x' : u.v} className="sy-cd-num">
            {now === null ? '--' : String(u.v).padStart(2, '0')}
          </span>
          <span className="sy-cd-label">{u.l}</span>
        </div>
      ))}
    </div>
  );
}

/** Mouvement lié au défilement : chaque [data-sp] reçoit --sp (-1 sous l'écran → 1 au-dessus) */
function useScrollMotion() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      document.querySelectorAll<HTMLElement>('.tpl-sylve [data-sp]').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) return;
        el.style.setProperty('--sp', Math.max(-1, Math.min(1, (vh / 2 - (r.top + r.height / 2)) / vh)).toFixed(3));
      });
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
      cancelAnimationFrame(raf);
    };
  }, []);
}

export default function SylvePage({ event, plan, guest, preview = false }: TemplateProps) {
  const { c, t, d, lang } = useInvite(event.content);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [party, setParty] = useState(0);
  useScrollMotion();
  const onAnswered = (status: string) => {
    if (status === 'yes') setParty((b) => b + 1);
  };

  const deadlinePassed = c.rsvpDeadline ? new Date(c.rsvpDeadline).getTime() < Date.now() : false;
  const mapQuery = c.venue.mapQuery || `${c.venue.name}, ${c.venue.address}`;
  const photos = realPhotos(c.gallery);
  const cover = photos[0];
  const strip = photos.slice(1);
  const late = photos[photos.length - 1];
  const cal = d.calendar(c.date);
  const dayMonth = `${String(cal.day).padStart(2, '0')}/${String(cal.month + 1).padStart(2, '0')}`;
  const mono = c.hosts.map((h) => h.trim().charAt(0).toUpperCase()).filter(Boolean).slice(0, 2);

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
    <main className="tpl-sylve" style={{ '--m1': JSON.stringify(mono[0] ?? ''), '--m2': JSON.stringify(mono[1] ?? '') } as React.CSSProperties}>
      {/* Ouverture : l'enveloppe de papier vert, rabat en pointe gaufré d'un monogramme dans un médaillon */}
      <Envelope recipient={guest?.name} onOpen={startMusic} duration={3000} decoration={
          <>
            <span className="sy-env-light" />
            <Leaves count={16} seed={7} />
          </>
        } />

      <ReadingThread />
      {party > 0 && (
        <div className="sy-celebrate" key={party}>
          <Leaves count={36} seed={party + 11} once />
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

      {/* Accueil : la photo pleine page, coupée en arc ; l'étiquette « save the date » ; les prénoms en capitales */}
      <section data-sp className={`sy-hero ${cover ? '' : 'is-plain'}`}>
        <div className="sy-hero-photo">{cover && <FocusImg src={cover} focus={c.photoFocus?.[cover]} alt="" className="sy-hero-img" />}</div>
        <span className="sy-hero-shade" aria-hidden="true" />
        <p className="sy-tab sy-in">
          <span>{c.headline || t.dateKicker}</span>
          <strong>{dayMonth}</strong>
        </p>
        <h1 className="sy-names sy-in" style={{ '--i': 2 } as React.CSSProperties}>
          {c.hosts.length > 1 && (
            <span className="sy-amp" aria-hidden="true">
              &amp;
            </span>
          )}
          <span className="sy-names-list">
            {c.hosts.map((h, i) => (
              <span key={i} aria-label={h}>
                {i > 0 && <span className="sr-only"> {t.and} </span>}
                <span aria-hidden="true">
                  <Letters text={h} start={i * 8} />
                </span>
              </span>
            ))}
          </span>
        </h1>
      </section>

      {/* L'arche verte : le mot d'accueil, la date, la signature et le lieu */}
      <section className="sy-arch-sec">
        <Reveal className="sy-arch">
          <p className="sy-dear">{t.dearGuests}</p>
          {c.intro && <p className="sy-intro">{c.intro}</p>}
          <div className="sy-date">
            <span className="sy-date-side">{cal.monthName}</span>
            <span className="sy-date-day">{cal.day}</span>
            <span className="sy-date-side">{d.time(c.date)}</span>
          </div>
          <p className="sy-date-year">{cal.year}</p>
          <p className="sy-sign">{c.hosts.join(' & ')}</p>
          <p className="sy-small">{t.venue}</p>
          <p className="sy-address">{c.venue.address}</p>
          <Pavilion />
          <p className="sy-venue-name">{c.venue.name}</p>
          <div className="sy-arch-links">
            <a className="sy-link" href={mapsSearch(mapQuery)} target="_blank" rel="noreferrer">
              {t.directions}
            </a>
            <a className="sy-link" href={calendarUrl(c)} target="_blank" rel="noreferrer">
              {t.addToCalendar}
            </a>
          </div>
        </Reveal>
      </section>

      {/* Photos : une bande qui défile à l'horizontale */}
      {strip.length > 0 && (
        <section className="sy-strip-sec">
          <Reveal className="sy-strip">
            {strip.map((src, i) => (
              <figure key={src} className="sy-strip-item" style={{ '--k': i } as React.CSSProperties}>
                <FocusImg src={src} focus={c.photoFocus?.[src]} alt="" className="sy-strip-img" />
              </figure>
            ))}
          </Reveal>
        </section>
      )}

      {/* Programme : une liste fine, l'heure à gauche */}
      {c.program.length > 0 && (
        <section className="sy-sec">
          <div className="sy-inner">
            <Reveal>
              <h2 className="sy-caps">{t.theProgram}</h2>
              <p className="sy-script">{t.programSub(c.hosts.length > 1)}</p>
            </Reveal>
            <ol className="sy-program">
              {c.program.map((p, i) => (
                <li key={`${p.time}-${p.title}-${i}`}>
                  <Reveal delay={i * 90} className="sy-step">
                    <span className="sy-step-time">{p.time}</span>
                    <span className="sy-step-body">
                      <span className="sy-step-title">{p.title}</span>
                      {p.place && <span className="sy-step-place">{p.place}</span>}
                      {p.description && <span className="sy-step-place">{p.description}</span>}
                    </span>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Familles */}
      {c.family && c.family.length > 0 && (
        <section className="sy-sec is-tint">
          <div className="sy-inner">
            <Reveal>
              <h2 className="sy-caps">{t.families(c.hosts.length > 1)}</h2>
            </Reveal>
            <div className="sy-family">
              {c.family.map((m, i) => (
                <Reveal key={m.role + i} delay={i * 100} className="sy-family-item">
                  <p className="sy-small">{m.role}</p>
                  <p className="sy-family-names">{m.names}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Histoire */}
      {c.story && c.story.length > 0 && (
        <section className="sy-sec">
          <div className="sy-inner">
            <Reveal>
              <h2 className="sy-caps">{storyTitle(event.type, c.hosts, lang)}</h2>
            </Reveal>
            <div className="sy-story">
              {c.story.map((s, i) => (
                <Reveal key={i} delay={i * 100} className="sy-story-item">
                  {s.title && <p className="sy-script">{s.title}</p>}
                  <p className="sy-text">{s.text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Tenue : le texte et la palette en pastilles */}
      {c.dressCode && (
        <section className="sy-sec">
          <div className="sy-inner">
            <Reveal>
              <h2 className="sy-caps">{t.dressCode}</h2>
              <p className="sy-text">{c.dressCode.text}</p>
              <Outfits photos={(c.dressCode.photos ?? []).filter(isOutfit)} />
              {c.dressCode.colors.length > 0 && (
                <>
                  <p className="sy-small sy-palette-label">{t.palette}</p>
                  <div className="sy-swatches">
                    {c.dressCode.colors.map((col, i) => (
                      <span key={col + i} className="sy-swatch" style={{ ...swatchStyle(col, c.dressCode!.fabrics), '--k': i } as React.CSSProperties} title={col} />
                    ))}
                  </div>
                </>
              )}
              {c.dressCode.photos?.some((p) => !isOutfit(p)) && (
                <div className="sy-dress-photos">
                  {c.dressCode.photos.filter((p) => !isOutfit(p)).map((src) => (
                    <FocusImg key={src} src={src} focus={c.photoFocus?.[src]} alt="" className="sy-dress-photo" />
                  ))}
                </div>
              )}
            </Reveal>
          </div>
        </section>
      )}

      {/* Cadeaux */}
      {c.gifts && (
        <section className="sy-sec is-tint">
          <div className="sy-inner">
            <Reveal>
              <h2 className="sy-caps">{t.gifts}</h2>
              <p className="sy-text">{c.gifts.text}</p>
              {c.gifts.details && <p className="gift-details">{c.gifts.details}</p>}
            </Reveal>
          </div>
        </section>
      )}

      {/* Réponse : un formulaire sobre, lignes fines et bouton vert */}
      <section className="sy-sec sy-rsvp-sec" id="rsvp">
        <div className="sy-inner">
          <Reveal>
            <h2 className="sy-caps">{plan.rsvp ? 'RSVP' : t.question}</h2>
            {plan.rsvp && <p className="sy-script">{t.rsvpLong}</p>}
            {c.rsvpDeadline && plan.rsvp && (
              <p className="sy-text">
                {t.before} {d.long(c.rsvpDeadline)}
              </p>
            )}
          </Reveal>
          <Reveal className="sy-form" delay={120}>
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
              <p className="sy-text">{t.rsvpViaLink}</p>
            ) : null}
          </Reveal>
        </div>
      </section>

      {/* Le temps qui reste, posé sur une photo à sommet arrondi */}
      <section data-sp className={`sy-count ${late ? '' : 'is-plain'}`}>
        <div className="sy-count-photo">{late && <FocusImg src={late} focus={c.photoFocus?.[late]} alt="" className="sy-count-img" />}</div>
        <span className="sy-count-shade" aria-hidden="true" />
        <Reveal className="sy-count-inner">
          <p className="sy-small is-light">{t.untilParty}</p>
          <Countdown date={c.date} />
        </Reveal>
      </section>

      {/* Fin : l'arche verte des contacts et le mot de la fin à la plume */}
      <footer className="sy-end">
        <Leaves count={12} seed={31} className="is-end" />
        <Reveal className="sy-arch is-end">
          {c.contacts && c.contacts.length > 0 && (
            <>
              <h2 className="sy-caps is-light">{t.question}</h2>
              <div className="sy-contacts">
                {c.contacts.map((ct) => (
                  <a key={ct.phone} className="sy-contact" href={`https://wa.me/${ct.phone}`} target="_blank" rel="noreferrer">
                    <WhatsAppIcon />
                    <span>{ct.name}</span>
                  </a>
                ))}
              </div>
            </>
          )}
          <p className="sy-closing">{c.closing ?? t.closing}</p>
          <p className="sy-monogram" aria-hidden="true" />
          <p className="sy-end-date">{d.dots(c.date)}</p>
        </Reveal>
        <p className="sy-made-with">
          {t.madeWith} <strong>Blessed Invite</strong>
        </p>
      </footer>
    </main>
  );
}
