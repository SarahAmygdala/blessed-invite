'use client';
import { useEffect, useRef, useState } from 'react';
import Envelope from '@/components/invite/Envelope';
import Reveal from '@/components/invite/Reveal';
import RsvpForm from '@/components/invite/RsvpForm';
import Gallery from '@/components/invite/Gallery';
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
import './eclat.css';

const IMG = '/templates/eclat';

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

const Img = ({ name, className }: { name: string; className: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img className={className} src={`${IMG}/${name}`} alt="" aria-hidden="true" loading="lazy" />
);

/** Petites icônes au trait (calendrier, horloge, repère) */
function Icon({ name }: { name: 'calendar' | 'clock' | 'pin' }) {
  const paths = {
    calendar: (
      <>
        <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
        <path d="M3.5 10h17M8 3v4M16 3v4" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.5V12l3 2" />
      </>
    ),
    pin: (
      <>
        <path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z" />
        <circle cx="12" cy="10" r="2.3" />
      </>
    ),
  };
  return (
    <svg className="ec-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

/** Générateur pseudo-aléatoire : mêmes positions côté serveur et navigateur */
function seeded(seed: number) {
  let a = seed * 9301;
  return () => (a = (a * 9301 + 49297) % 233280) / 233280;
}

/** Pluie de paillettes holographiques (petits carrés qui tournoient en tombant) */
function SequinRain({ count = 60, seed = 7, className = '' }: { count?: number; seed?: number; className?: string }) {
  const rnd = seeded(seed);
  return (
    <span className={`ec-rain ${className}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          style={
            {
              left: `${(rnd() * 100).toFixed(1)}%`,
              '--s': `${(5 + rnd() * 6).toFixed(1)}px`,
              '--dur': `${(2.6 + rnd() * 2.4).toFixed(2)}s`,
              '--delay': `${(rnd() * 1.6).toFixed(2)}s`,
              '--x': `${((rnd() - 0.5) * 120).toFixed(0)}px`,
              '--h': `${Math.round(rnd() * 360)}deg`,
            } as React.CSSProperties
          }
        />
      ))}
    </span>
  );
}

/** Éclats de lumière : petites étoiles à quatre branches qui scintillent sur les paillettes */
function Glints({ count = 10, seed = 5, className = '' }: { count?: number; seed?: number; className?: string }) {
  const rnd = seeded(seed);
  return (
    <span className={`ec-glints ${className}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          style={
            {
              left: `${(4 + rnd() * 92).toFixed(1)}%`,
              top: `${(4 + rnd() * 92).toFixed(1)}%`,
              '--s': `${Math.round(14 + rnd() * 18)}px`,
              '--dur': `${(2.4 + rnd() * 2.6).toFixed(2)}s`,
              '--delay': `${(rnd() * 4).toFixed(2)}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </span>
  );
}

/** Compte à rebours : chiffres dans des pastilles chromées ; chaque chiffre qui change bascule */
function ChromeCountdown({ date }: { date: string }) {
  const { t } = useInviteText();
  const target = new Date(date).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (now !== null && target <= now)
    return (
      <div className="ec-today">
        <p className="ec-today-text ec-chrome">{t.today}</p>
        <SequinRain count={50} seed={21} className="is-loop" />
      </div>
    );
  const diff = Math.max(0, target - (now ?? target));
  const units = [
    { v: Math.floor(diff / 86400000), l: t.countdown.jours },
    { v: Math.floor(diff / 3600000) % 24, l: t.countdown.heures },
    { v: Math.floor(diff / 60000) % 60, l: t.countdown.minutes },
    { v: Math.floor(diff / 1000) % 60, l: t.countdown.secondes },
  ];
  return (
    <div className="ec-cd" role="timer" aria-label={t.countdownAria}>
      {units.map((u, i) => (
        <div key={u.l} className="ec-cd-unit" style={{ '--i': i } as React.CSSProperties}>
          <span key={now === null ? 'x' : u.v} className="ec-cd-num">
            {now === null ? '--' : String(u.v).padStart(2, '0')}
          </span>
          <span className="ec-cd-label">{u.l}</span>
        </div>
      ))}
    </div>
  );
}

/**
 * Modèle « Éclat » (anniversaire) : soirée argent et holographique. Mur de paillettes qui scintille,
 * pastille argentée qu'on décolle pour ouvrir l'invitation, portrait dans un anneau chromé sur une carte de verre dépoli
 * (qui s'incline sous la souris), ballons argentés, compte à rebours en pastilles chromées,
 * pluie de paillettes quand l'invité répond « oui ». Les sections vides sont masquées.
 */
export default function EclatPage({ event, plan, guest, preview = false }: TemplateProps) {
  const { c, t, d, lang } = useInvite(event.content);
  const audioRef = useRef<HTMLAudioElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  /** Chaque « oui » déclenche une pluie de paillettes */
  const [burst, setBurst] = useState(0);

  const title = eventTitle(c.hosts);
  const name = c.hosts.join(' & ');
  const deadlinePassed = c.rsvpDeadline ? new Date(c.rsvpDeadline).getTime() < Date.now() : false;
  const mapQuery = c.venue.mapQuery || `${c.venue.name}, ${c.venue.address}`;
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const photos = realPhotos(c.gallery);
  const heroPhoto = photos.find((p) => !p.toLowerCase().endsWith('.svg'));
  const cal = d.calendar(c.date);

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
  const onAnswered = (status: string) => {
    if (status === 'yes') setBurst((b) => b + 1);
  };

  /** La carte d'accueil s'incline légèrement vers la souris, un reflet suit le pointeur (souris seulement) */
  function tilt(e: React.PointerEvent<HTMLElement>) {
    const el = cardRef.current;
    if (!el || e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    el.style.setProperty('--rx', `${((0.5 - y) * 8).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${((x - 0.5) * 10).toFixed(2)}deg`);
    el.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
    el.classList.add('is-tilting');
  }
  function untilt() {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.classList.remove('is-tilting');
  }

  return (
    <main className="tpl-eclat">
      <Envelope
        recipient={guest?.name}
        onOpen={startMusic}
        hint={t.peelHint}
        decoration={
          <>
            <Glints count={14} seed={11} />
            <SequinRain count={44} seed={3} className="is-open" />
          </>
        }
      />

      {burst > 0 && (
        <div key={burst} className="ec-celebrate" aria-hidden="true">
          <SequinRain count={80} seed={burst + 9} />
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

      {/* Accueil : le mur de paillettes, une carte de verre dépoli avec le portrait dans un anneau chromé,
          la date sur une pastille argentée posée en biais, des ballons argentés qui flottent */}
      <section className="ec-hero ec-sequins" onPointerMove={tilt} onPointerLeave={untilt}>
        <span className="ec-sheen" aria-hidden="true" />
        <Glints count={12} seed={5} />
        <Img name="balloons.webp" className="ec-hero-balloons" />
        <Img name="balloons.webp" className="ec-hero-balloons ec-hero-balloons-r" />
        <h1 className="sr-only">{title}</h1>
        <div className="ec-hero-stage">
          <div className="ec-glass ec-hero-card" ref={cardRef}>
            <span className="ec-glare" aria-hidden="true" />
            <span className="ec-badge" aria-hidden="true">
              <span className="ec-badge-day">{String(cal.day).padStart(2, '0')}</span>
              <span className="ec-badge-month">{cal.monthName.slice(0, 3).replace('.', '')}</span>
            </span>
            {/* La photo en fond discret : voilée de nacre, elle s'efface vers le bas où se pose le texte */}
            <div className={`ec-card-bg${heroPhoto ? '' : ' is-empty'}`} aria-hidden="true">
              {heroPhoto ? (
                <FocusImg src={heroPhoto} focus={c.photoFocus?.[heroPhoto]} anchor={[0.5, 0.3]} fallback="50% 22%" aria-hidden="true" fetchPriority="high" />
              ) : (
                <span className="ec-card-initial">{c.hosts[0]?.charAt(0).toUpperCase()}</span>
              )}
              <span className="ec-card-veil" />
            </div>
            <span className="ec-card-frame" aria-hidden="true" />
            <p className="ec-kicker ec-in" style={{ '--i': 1 } as React.CSSProperties}>
              {t.youreInvited}
            </p>
            <p className="ec-hero-name ec-in" style={{ '--i': 2 } as React.CSSProperties}>
              <span className="ec-shine">{name}</span>
            </p>
            {c.headline && (
              <p className="ec-hero-headline ec-in" style={{ '--i': 3 } as React.CSSProperties}>
                {c.headline}
              </p>
            )}
            <p className="ec-hero-date ec-in" style={{ '--i': 4 } as React.CSSProperties}>
              {d.long(c.date)} · {d.time(c.date)}
            </p>
          </div>
        </div>
        <a className="ec-scroll ec-in" style={{ '--i': 6 } as React.CSSProperties} href="#ec-hello">
          <span>{t.discover}</span>
          <i aria-hidden="true" />
        </a>
      </section>

      {/* Mot d'accueil et les trois infos (date, heure, lieu) séparées par des filets argentés */}
      <section className="ec-sec ec-pearl" id="ec-hello">
        <div className="ec-inner">
          <Reveal>
            <h2 className="ec-title">{t.dearGuests}</h2>
            <span className="ec-rule" aria-hidden="true" />
            {c.hostsFull?.some(Boolean) && <p className="ec-fullnames">{c.hostsFull.filter(Boolean).join('  &  ')}</p>}
            {c.intro && <p className="ec-intro ec-intro-lead">{c.intro}</p>}
          </Reveal>
          <Reveal className="ec-facts">
            <div className="ec-fact" style={{ '--i': 0 } as React.CSSProperties}>
              <Icon name="calendar" />
              <span className="ec-fact-label">{d.dayName(c.date)}</span>
              <span className="ec-fact-value">{d.dayMonthYear(c.date)}</span>
            </div>
            <div className="ec-fact" style={{ '--i': 1 } as React.CSSProperties}>
              <Icon name="clock" />
              <span className="ec-fact-label">{t.at}</span>
              <span className="ec-fact-value">{d.time(c.date)}</span>
            </div>
            <div className="ec-fact" style={{ '--i': 2 } as React.CSSProperties}>
              <Icon name="pin" />
              <span className="ec-fact-label">{c.city || t.venue}</span>
              <span className="ec-fact-value">{c.venue.name}</span>
            </div>
          </Reveal>
          {c.quote?.text && (
            <Reveal className="ec-quote">
              <Quote text={c.quote.text} author={c.quote.author} />
            </Reveal>
          )}
        </div>
      </section>

      {/* Save the date : la date en très grand (jour chromé dans un anneau irisé qui tourne),
          puis le compte à rebours dans une barre de verre fumé, sur fond graphite pailleté */}
      <section className="ec-sec ec-dark ec-std-sec">
        <span className="ec-dark-sequins" aria-hidden="true" />
        <Glints count={8} seed={17} className="is-soft" />
        <div className="ec-inner">
          <Reveal className="ec-std">
            <p className="ec-std-kicker">Save the date</p>
            <div className="ec-std-date">
              <span className="ec-std-side ec-std-left">{d.dayName(c.date)}</span>
              <span className="ec-std-day">
                <span className="ec-std-ring" aria-hidden="true" />
                <span className="ec-chrome">{cal.day}</span>
              </span>
              <span className="ec-std-side ec-std-right">
                {cal.monthName}
                <small>{cal.year}</small>
              </span>
            </div>
            <p className="ec-std-when">
              {d.time(c.date)} · {c.venue.name}
            </p>
            <p className="ec-std-near">{t.bigDayNear}</p>
            <ChromeCountdown date={c.date} />
            <a className="ec-btn ec-btn-chrome" href={calendarUrl(c)} target="_blank" rel="noreferrer">
              <Icon name="calendar" />
              {t.addToCalendar}
            </a>
          </Reveal>
        </div>
      </section>

      {/* Photos : mosaïque aux reflets holographiques */}
      {photos.length > 0 && (
        <section className="ec-sec ec-pearl ec-photos-sec">
          <div className="ec-inner ec-inner-wide">
            <Reveal>
              <h2 className="ec-title">{t.moments(c.hosts.length > 1)}</h2>
              <span className="ec-rule" aria-hidden="true" />
            </Reveal>
            <Gallery photos={photos} focus={c.photoFocus} />
          </div>
        </section>
      )}

      {/* Programme : une carte nacrée numérotée par étape, qui bascule en place à l'apparition */}
      {c.program.length > 0 && (
        <section className="ec-sec ec-program-sec">
          <div className="ec-inner">
            <Reveal>
              <p className="ec-kicker">{t.programSub(c.hosts.length > 1)}</p>
              <h2 className="ec-title">{t.theProgram}</h2>
              <span className="ec-rule" aria-hidden="true" />
            </Reveal>
            <Reveal className="ec-plan-wrap">
              <ol className="ec-plan">
                {c.program.map((p, i) => (
                  <li key={`${p.time}-${p.title}-${i}`} className="ec-plan-card" style={{ '--i': i } as React.CSSProperties}>
                    <span className="ec-plan-top">
                      <span className="ec-plan-num">{String(i + 1).padStart(2, '0')}</span>
                      {p.icon && (
                        <span className="ec-plan-icon" aria-hidden="true">
                          <ProgramIcon name={p.icon} size={17} strokeWidth={1.5} />
                        </span>
                      )}
                    </span>
                    <span className="ec-plan-time">{p.time}</span>
                    <span className="ec-plan-line" aria-hidden="true" />
                    <span className="ec-plan-title">{p.title}</span>
                    {p.place && <span className="ec-plan-place">{p.place}</span>}
                    {p.description && <span className="ec-plan-desc">{p.description}</span>}
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </section>
      )}

      {/* Famille */}
      {c.family && c.family.length > 0 && (
        <section className="ec-sec ec-pearl">
          <div className="ec-inner">
            <Reveal>
              <h2 className="ec-title">{t.families(c.hosts.length > 1)}</h2>
              <span className="ec-rule" aria-hidden="true" />
            </Reveal>
            <Family members={c.family} />
          </div>
        </section>
      )}

      {/* Histoire */}
      {c.story && c.story.length > 0 && (
        <section className="ec-sec">
          <div className="ec-inner">
            <Reveal>
              <h2 className="ec-title">{storyTitle(event.type, c.hosts, lang)}</h2>
              <span className="ec-rule" aria-hidden="true" />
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

      {/* Lieu : un repère chromé qui tombe, la carte dans un cadre chromé */}
      <section className="ec-sec ec-pearl ec-venue-sec">
        <div className="ec-inner">
          <Reveal>
            <span className="ec-pin" aria-hidden="true">
              <Icon name="pin" />
            </span>
            <h2 className="ec-title">{t.venue}</h2>
            <span className="ec-rule" aria-hidden="true" />
            <p className="ec-venue">{c.venue.name}</p>
            <p className="ec-muted">{c.venue.address}</p>
          </Reveal>
          <Reveal delay={150} className="ec-map-reveal">
            <div className="ec-map">
              <iframe title={`${t.map} : ${c.venue.name}`} src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=14&output=embed`} loading="eager" referrerPolicy="no-referrer-when-downgrade" />
            </div>
            <a className="ec-btn" href={mapsLink} target="_blank" rel="noreferrer">
              <Icon name="pin" />
              {t.directions}
            </a>
          </Reveal>
        </div>
      </section>

      {/* Tenue */}
      {c.dressCode && (
        <section className="ec-sec section-dress">
          <div className="ec-inner">
            <Reveal>
              <p className="ec-kicker">{t.dressWanted}</p>
              <h2 className="ec-title">{t.dressCode}</h2>
              <span className="ec-rule" aria-hidden="true" />
              <DressCode text={c.dressCode.text} colors={c.dressCode.colors} photos={c.dressCode.photos} fabrics={c.dressCode.fabrics} focus={c.photoFocus} />
            </Reveal>
          </div>
        </section>
      )}

      {/* Cadeaux et réponse : cartes de verre dépoli au liseré irisé, sur le mur de paillettes */}
      <section className="ec-sec ec-sequins ec-rsvp-sec" id="rsvp">
        <span className="ec-sheen" aria-hidden="true" />
        <Glints count={10} seed={29} />
        <div className="ec-inner">
          {c.gifts && (
            <Reveal className="ec-glass ec-holo-border ec-gift">
              <h2 className="ec-title">{t.gifts}</h2>
              <span className="ec-rule" aria-hidden="true" />
              <p className="ec-intro">{c.gifts.text}</p>
              {c.gifts.details && <p className="gift-details">{c.gifts.details}</p>}
            </Reveal>
          )}
          <Reveal className="ec-glass ec-holo-border ec-rsvp" delay={120}>
            <h2 className="ec-title">{plan.rsvp ? t.rsvpLong : t.question}</h2>
            <span className="ec-rule" aria-hidden="true" />
            {c.rsvpDeadline && plan.rsvp && (
              <p className="ec-muted">
                {t.before} {d.long(c.rsvpDeadline)}
              </p>
            )}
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
              <p className="ec-intro">{t.rsvpViaLink}</p>
            ) : (
              <div className="contacts">
                {(c.contacts ?? []).map((ct) => (
                  <a key={ct.phone} className="ec-btn" href={`https://wa.me/${ct.phone}`} target="_blank" rel="noreferrer">
                    WhatsApp {ct.name}
                  </a>
                ))}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* Fin : graphite, les ballons argentés montent puis flottent */}
      <footer className="ec-closing ec-dark">
        <span className="ec-dark-sequins" aria-hidden="true" />
        <Glints count={9} seed={41} className="is-soft" />
        <div className="ec-inner">
          <Reveal className="ec-closing-reveal">
            <Img name="balloons.webp" className="ec-closing-balloons" />
            <p className="ec-closing-text">{c.closing ?? t.closing}</p>
            <p className="ec-closing-name ec-chrome">{name}</p>
            <p className="ec-closing-date">{d.dots(c.date)}</p>
          </Reveal>
        </div>
        <p className="ec-made-with">
          {t.madeWith} <strong>Blessed Invite</strong>
        </p>
      </footer>
    </main>
  );
}
