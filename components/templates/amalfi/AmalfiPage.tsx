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
import './amalfi.css';

const IMG = '/templates/amalfi';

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

/** Cœur dessiné à la main qui entoure le jour J dans le calendrier (se dessine à l'apparition) */
const HeartMark = () => (
  <svg className="am-heart" viewBox="0 0 60 56" aria-hidden="true">
    <path d="M30 51C18 42 5 33 5 19 5 10 12 4 20 5c5 .6 8.5 4 10 8 1.8-4.4 5.6-7.8 11-8 8-.2 14 6.4 13.5 14.6C53.6 33 41.6 42 30 51Z" />
  </svg>
);

/** Ligne bleue ondulée tracée à la main (séparateur de titres) */
const Squiggle = ({ className = '' }: { className?: string }) => (
  <svg className={`am-squiggle ${className}`} viewBox="0 0 120 14" aria-hidden="true">
    <path d="M2 7c8-7 14-7 20 0s12 7 19 0 13-7 19 0 12 7 19 0 13-7 19 0 12 7 20 0" />
  </svg>
);

const WEEK: Record<string, string[]> = {
  fr: ['L', 'M', 'M', 'J', 'V', 'S', 'D'],
  en: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
  mg: ['Al', 'Ta', 'Ar', 'Ak', 'Zo', 'As', 'Ah'],
};

/** Calendrier du mois, le jour de la fête entouré d'un cœur */
function MonthCalendar({ iso }: { iso: string }) {
  const { d, lang } = useInviteText();
  const cal = d.calendar(iso);
  const first = new Date(Date.UTC(cal.year, cal.month, 1)).getUTCDay(); // 0 = dimanche
  const offset = (first + 6) % 7; // semaine commençant le lundi
  const days = new Date(Date.UTC(cal.year, cal.month + 1, 0)).getUTCDate();
  return (
    <div className="am-cal">
      <p className="am-cal-month">{cal.monthName}</p>
      <div className="am-cal-grid" role="grid" aria-label={`${cal.day} ${cal.monthName} ${cal.year}`}>
        {(WEEK[lang] ?? WEEK.fr).map((w, i) => (
          <span key={`w${i}`} className="am-cal-wd">
            {w}
          </span>
        ))}
        {Array.from({ length: offset }, (_, i) => (
          <span key={`e${i}`} />
        ))}
        {Array.from({ length: days }, (_, i) => (
          <span key={i} className={`am-cal-day ${i + 1 === cal.day ? 'is-day' : ''}`}>
            {i + 1 === cal.day && <HeartMark />}
            <b>{i + 1}</b>
          </span>
        ))}
      </div>
    </div>
  );
}

/** Compte à rebours en tranches de citron */
function LemonCountdown({ date }: { date: string }) {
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
      <div className="am-today">
        <Img name="cocktail.webp" className="am-today-glass" />
        <p className="am-today-text">{t.today}</p>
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
    <div className="am-cd" role="timer" aria-label={t.countdownAria}>
      {units.map((u) => (
        <div key={u.l} className="am-cd-unit">
          <span className="am-cd-slice">
            <span className="am-cd-num">{now === null ? '--' : String(u.v).padStart(2, '0')}</span>
          </span>
          <span className="am-cd-label">{u.l}</span>
        </div>
      ))}
    </div>
  );
}

/** Photos : une pile de cartes postales d'Italie ; on envoie la carte du dessus derrière la pile (flèches ou glisser) */
function PostcardStack({ photos, focus, sender, stamp }: { photos: string[]; focus?: Record<string, string>; sender: string; stamp: string }) {
  const { t } = useInviteText();
  const n = photos.length;
  const [index, setIndex] = useState(0);
  const [flying, setFlying] = useState<'next' | 'prev' | null>(null);
  const touchX = useRef<number | null>(null);
  const next = () => {
    if (flying || n < 2) return;
    setFlying('next');
    setTimeout(() => {
      setIndex((i) => (i + 1) % n);
      setFlying(null);
    }, 420);
  };
  const prev = () => {
    if (flying || n < 2) return;
    setIndex((i) => (i - 1 + n) % n);
    setFlying('prev');
    setTimeout(() => setFlying(null), 420);
  };
  return (
    <div className="am-postcards">
      <div
        className="am-stack"
        onClick={next}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (dx < -40) next();
          else if (dx > 40) prev();
        }}
      >
        {photos.map((src, i) => {
          const pos = (i - index + n) % n;
          const fly = pos === 0 && flying ? `is-${flying}` : '';
          return (
            <figure key={src} className={`am-postcard am-pos-${Math.min(pos, 3)} ${fly}`} aria-hidden={pos !== 0}>
              <div className="am-postcard-photo">
                <FocusImg src={src} focus={focus?.[src]} anchor={[0.5, 0.38]} fallback="50% 30%" alt="" loading="lazy" />
              </div>
              <span className="am-stamp" aria-hidden="true">
                <Img name="lemons.webp" className="am-stamp-img" />
              </span>
              <span className="am-postmark" aria-hidden="true">
                <span>
                  {stamp.slice(0, 5)}
                  <br />
                  {stamp.slice(6)}
                </span>
              </span>
              <figcaption className="am-postcard-caption">
                <span className="am-postcard-sender">{sender}</span>
                <span className="am-postcard-count">
                  {String(i + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
                </span>
              </figcaption>
            </figure>
          );
        })}
      </div>
      {n > 1 && (
        <div className="am-carousel-nav">
          <button type="button" className="am-arrow" onClick={prev} aria-label={t.prevPhoto}>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <span className="am-dots" aria-hidden="true">
            {photos.map((src, i) => (
              <i key={src} className={i === index ? 'is-on' : ''} />
            ))}
          </span>
          <button type="button" className="am-arrow" onClick={next} aria-label={t.nextPhoto}>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Modèle « Amalfi » (anniversaire) : l'été sur la côte italienne, citrons à l'aquarelle, rayures jaunes et bleues,
 * bleu outremer. Enveloppe au cadre ondulé qui s'ouvre en deux portes, accueil façon magazine (photo au double filet bleu,
 * date entre deux filets), calendrier du mois avec le jour entouré d'un cœur, programme sur un fil
 * bleu dessiné à la main, photos en pile de cartes postales,
 * compte à rebours en tranches de citron. Les sections vides sont masquées.
 */
export default function AmalfiPage({ event, plan, guest, preview = false }: TemplateProps) {
  const { c, t, d, lang } = useInvite(event.content);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  const title = eventTitle(c.hosts);
  const name = c.hosts.join(' & ');
  const deadlinePassed = c.rsvpDeadline ? new Date(c.rsvpDeadline).getTime() < Date.now() : false;
  const mapQuery = c.venue.mapQuery || `${c.venue.name}, ${c.venue.address}`;
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const photos = realPhotos(c.gallery);
  const dateSlash = d.dots(c.date).replace(/\./g, '/');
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
    <main className="tpl-amalfi">
      <Envelope
        recipient={guest?.name}
        onOpen={startMusic}
        decoration={
          <>
            <Img name="lemons.webp" className="am-env-lemon am-env-lemon-1" />
            <Img name="lemons.webp" className="am-env-lemon am-env-lemon-2" />
          </>
        }
      />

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

      {/* Accueil façon magazine de la Riviera : la photo dans un cadre à double filet bleu,
          le prénom en grande serif, la date entre deux filets */}
      <section className="am-hero">
        <h1 className="sr-only">{title}</h1>
        <div className="am-frame-wrap">
          <div className="am-frame">
            {heroPhoto ? (
              <FocusImg src={heroPhoto} focus={c.photoFocus?.[heroPhoto]} anchor={[0.5, 0.36]} fallback="50% 25%" aria-hidden="true" fetchPriority="high" />
            ) : (
              <span className="am-frame-empty" />
            )}
          </div>
        </div>
        <div className="am-hero-text">
          <p className="am-hero-kicker am-in">{t.youreInvited}</p>
          <p className="am-hero-name am-in" style={{ '--i': 1 } as React.CSSProperties}>
            {name}
          </p>
          {c.headline && (
            <p className="am-hero-headline am-in" style={{ '--i': 2 } as React.CSSProperties}>
              {c.headline}
            </p>
          )}
          <p className="am-hero-date am-in" style={{ '--i': 3 } as React.CSSProperties}>
            <span>{d.long(c.date)}</span>
          </p>
          <p className="am-hero-when am-in" style={{ '--i': 4 } as React.CSSProperties}>
            {d.time(c.date)}
            {c.city ? ` · ${c.city}` : ''}
          </p>
        </div>
        <a className="am-scroll" href="#am-hello">
          <span>{t.discover}</span>
          <i aria-hidden="true" />
        </a>
      </section>

      {/* Bandeau bleu : le mot d'accueil, puis le calendrier du mois */}
      <section className="am-blue" id="am-hello">
        <div className="am-inner">
          <Reveal>
            <h2 className="am-title am-title-light">{t.dearGuests}</h2>
            {c.hostsFull?.some(Boolean) && <p className="am-fullnames">{c.hostsFull.filter(Boolean).join('  &  ')}</p>}
            {c.intro && <p className="am-intro">{c.intro}</p>}
          </Reveal>
          <Reveal className="am-cal-wrap">
            <Img name="cocktail.webp" className="am-cal-glass" />
            <MonthCalendar iso={c.date} />
            <p className="am-cal-when">
              {d.long(c.date)} · {t.at} {d.time(c.date)}
            </p>
          </Reveal>
          {c.quote?.text && (
            <Reveal className="am-quote">
              <Quote text={c.quote.text} author={c.quote.author} />
            </Reveal>
          )}
        </div>
      </section>

      {/* Programme : un fil bleu ondulé relie les étapes */}
      {c.program.length > 0 && (
        <section className="am-sec am-program-sec">
          <div className="am-inner">
            <Reveal>
              <p className="am-kicker">{t.programSub(c.hosts.length > 1)}</p>
              <h2 className="am-title">{t.theProgram}</h2>
              <Squiggle />
            </Reveal>
            <ol className="am-timeline">
              {c.program.map((p, i) => (
                <Reveal key={`${p.time}-${p.title}-${i}`} delay={i * 100} className={`am-step ${i % 2 ? 'is-right' : ''}`}>
                  <span className="am-step-icon" aria-hidden="true">
                    {p.icon ? <ProgramIcon name={p.icon} size={26} strokeWidth={1.4} /> : <i />}
                  </span>
                  <span className="am-step-text">
                    <span className="am-step-time">{p.time}</span>
                    <span className="am-step-title">{p.title}</span>
                    {p.place && <span className="am-step-place">{p.place}</span>}
                    {p.description && <span className="am-step-desc">{p.description}</span>}
                  </span>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Photos : cartes postales d'Italie sur les rayures bleues */}
      {photos.length > 0 && (
        <section className="am-sec am-stripes-blue am-photos-sec">
          <div className="am-inner">
            <Reveal>
              <h2 className="am-title am-title-pill">{t.moments(c.hosts.length > 1)}</h2>
            </Reveal>
            <Reveal delay={150}>
              <PostcardStack photos={photos} focus={c.photoFocus} sender={name} stamp={d.dots(c.date)} />
            </Reveal>
          </div>
        </section>
      )}

      {/* Famille */}
      {c.family && c.family.length > 0 && (
        <section className="am-sec">
          <div className="am-inner">
            <Reveal>
              <h2 className="am-title">{t.families(c.hosts.length > 1)}</h2>
              <Squiggle />
            </Reveal>
            <Family members={c.family} />
          </div>
        </section>
      )}

      {/* Histoire */}
      {c.story && c.story.length > 0 && (
        <section className="am-sec am-cream">
          <div className="am-inner">
            <Reveal>
              <h2 className="am-title">{storyTitle(event.type, c.hosts, lang)}</h2>
              <Squiggle />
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

      {/* Lieu */}
      <section className="am-sec am-venue-sec">
        <div className="am-inner">
          <Reveal>
            <h2 className="am-title">{t.venue}</h2>
            <Squiggle />
            <p className="am-venue">{c.venue.name}</p>
            <p className="am-muted">{c.venue.address}</p>
            <p className="am-muted">
              {t.from} {d.time(c.date)}
            </p>
          </Reveal>
          <Reveal delay={150}>
            <div className="am-map">
              <iframe title={`${t.map} : ${c.venue.name}`} src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=14&output=embed`} loading="eager" referrerPolicy="no-referrer-when-downgrade" />
            </div>
            <a className="am-btn am-btn-lemon" href={mapsLink} target="_blank" rel="noreferrer">
              {t.directions}
            </a>
          </Reveal>
        </div>
      </section>

      {/* Tenue */}
      {c.dressCode && (
        <section className="am-sec am-cream section-dress">
          <div className="am-inner">
            <Reveal>
              <p className="am-kicker">{t.dressWanted}</p>
              <h2 className="am-title">{t.dressCode}</h2>
              <Squiggle />
              <DressCode text={c.dressCode.text} colors={c.dressCode.colors} photos={c.dressCode.photos} fabrics={c.dressCode.fabrics} focus={c.photoFocus} />
            </Reveal>
          </div>
        </section>
      )}

      {/* Cadeaux : une carte ondulée sur les rayures bleues, des citrons aux coins */}
      {c.gifts && (
        <section className="am-sec am-stripes-blue">
          <div className="am-inner">
            <Reveal className="am-wavy am-gift">
              <Img name="lemons.webp" className="am-corner am-corner-tl" />
              <Img name="lemons.webp" className="am-corner am-corner-br" />
              <h2 className="am-title">{t.gifts}</h2>
              <Squiggle />
              <p className="am-intro">{c.gifts.text}</p>
              {c.gifts.details && <p className="gift-details">{c.gifts.details}</p>}
            </Reveal>
          </div>
        </section>
      )}

      {/* Compte à rebours */}
      <section className="am-sec am-countdown-sec">
        <div className="am-inner">
          <Reveal>
            <p className="am-kicker">{t.bigDayNear}</p>
            <h2 className="am-title">{t.countdownLeft}</h2>
            <Squiggle />
            <LemonCountdown date={c.date} />
            <a className="am-btn" href={calendarUrl(c)} target="_blank" rel="noreferrer">
              {t.addToCalendar}
            </a>
          </Reveal>
        </div>
      </section>

      {/* RSVP : carte ondulée sur les rayures jaunes */}
      <section className="am-sec am-yellow am-rsvp-sec" id="rsvp">
        <div className="am-inner">
          <Reveal className="am-wavy am-rsvp">
            <Img name="lemons.webp" className="am-corner am-corner-tr" />
            <h2 className="am-title">{plan.rsvp ? t.rsvpLong : t.question}</h2>
            <Squiggle />
            {c.rsvpDeadline && plan.rsvp && (
              <p className="am-muted">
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
              <p className="am-intro">{t.rsvpViaLink}</p>
            ) : (
              <div className="contacts">
                {(c.contacts ?? []).map((ct) => (
                  <a key={ct.phone} className="am-btn" href={`https://wa.me/${ct.phone}`} target="_blank" rel="noreferrer">
                    WhatsApp {ct.name}
                  </a>
                ))}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* Fin : bleu outremer, le cocktail qui trinque */}
      <footer className="am-closing">
        <div className="am-inner">
          <Reveal>
            <Img name="cocktail.webp" className="am-closing-glass" />
            <p className="am-closing-text">{c.closing ?? t.closing}</p>
            <p className="am-closing-name">{name}</p>
            <p className="am-closing-date">{dateSlash}</p>
          </Reveal>
        </div>
        <p className="am-made-with">
          {t.madeWith} <strong>Blessed Invite</strong>
        </p>
      </footer>
    </main>
  );
}
