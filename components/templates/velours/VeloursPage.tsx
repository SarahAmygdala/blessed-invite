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
import './velours.css';

const IMG = '/templates/velours';

/** Lien « Ajouter à Google Agenda » (5 h de durée) */
function calendarUrl(c: EventContent) {
  const start = new Date(c.date);
  const end = new Date(start.getTime() + 5 * 3600 * 1000);
  const f = (x: Date) => x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${eventTitle(c.hosts)}${c.headline ? ` — ${c.headline}` : ''}`,
    dates: `${f(start)}/${f(end)}`,
    location: `${c.venue.name}, ${c.venue.address}`,
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

function Img({ name, className = '' }: { name: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={className} src={`${IMG}/${name}`} alt="" aria-hidden="true" loading="lazy" />;
}

function Icon({ name }: { name: 'calendar' | 'clock' | 'pin' }) {
  const p = { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true, className: 'vl-icon' };
  if (name === 'calendar')
    return (
      <svg {...p}>
        <rect x="3.5" y="5" width="17" height="15" rx="2" />
        <path d="M3.5 10h17M8 3v4M16 3v4" />
      </svg>
    );
  if (name === 'clock')
    return (
      <svg {...p}>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.5V12l3 2" />
      </svg>
    );
  return (
    <svg {...p}>
      <path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.8" r="2.3" />
    </svg>
  );
}

/** Filet de titre : deux traits fins qui se tracent depuis le centre, une perle dorée */
function Rule({ light = false }: { light?: boolean }) {
  return (
    <span className={`vl-rule ${light ? 'is-light' : ''}`} aria-hidden="true">
      <i />
      <b />
      <i />
    </span>
  );
}

/** Titre animé mot à mot : chaque mot monte derrière un cache (quand son bloc apparaît) */
function Words({ text }: { text: string }) {
  const words = text.split(' ').filter(Boolean);
  return (
    <>
      {words.flatMap((w, i) => [
        i > 0 ? ' ' : null,
        <span key={i} className="vl-w">
          <span style={{ '--w': i } as React.CSSProperties}>{w}</span>
        </span>,
      ])}
    </>
  );
}

/** Générateur pseudo-aléatoire : mêmes positions côté serveur et navigateur */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/** Bulles de champagne qui montent doucement, avec quelques paillettes d'or */
function Bubbles({ count = 22, seed = 3, className = '' }: { count?: number; seed?: number; className?: string }) {
  const r = seeded(seed);
  return (
    <span className={`vl-bubbles ${className}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const size = 2 + r() * 5;
        return (
          <i
            key={i}
            className={r() > 0.7 ? 'is-gold' : ''}
            style={
              {
                left: `${r() * 100}%`,
                width: size,
                height: size,
                '--d': `${9 + r() * 10}s`,
                '--dl': `${-r() * 18}s`,
                '--sway': `${(r() - 0.5) * 50}px`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </span>
  );
}

/** Réponse « oui » : une gerbe de bulles et de paillettes d'or jaillit du centre */
function Cheers({ seed }: { seed: number }) {
  const r = seeded(seed);
  return (
    <div className="vl-cheers" aria-hidden="true">
      {Array.from({ length: 64 }, (_, i) => {
        const a = r() * Math.PI * 2;
        const dist = 120 + r() * 300;
        return (
          <i
            key={i}
            className={i % 3 === 0 ? 'is-flake' : ''}
            style={
              {
                '--x': `${Math.cos(a) * dist}px`,
                '--y': `${Math.sin(a) * dist - 80}px`,
                '--s': (0.5 + r() * 1.2).toFixed(2),
                '--dl': `${r() * 0.25}s`,
                '--rot': `${r() * 540}deg`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
}

/** Compte à rebours : quatre chiffres fins séparés par des filets d'or */
function Countdown({ date }: { date: string }) {
  const { t } = useInviteText();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const target = new Date(date).getTime();
  if (now !== null && target <= now) return <p className="vl-today">{t.today}</p>;
  const diff = Math.max(0, target - (now ?? 0));
  const units = [
    { v: Math.floor(diff / 86400000), l: t.countdown.jours },
    { v: Math.floor(diff / 3600000) % 24, l: t.countdown.heures },
    { v: Math.floor(diff / 60000) % 60, l: t.countdown.minutes },
    { v: Math.floor(diff / 1000) % 60, l: t.countdown.secondes },
  ];
  return (
    <div className="vl-cd" role="timer" aria-label={t.countdownAria}>
      {units.map((u) => (
        <div key={u.l} className="vl-cd-unit">
          <span key={now === null ? 'x' : u.v} className="vl-cd-num">
            {now === null ? '--' : String(u.v).padStart(2, '0')}
          </span>
          <span className="vl-cd-label">{u.l}</span>
        </div>
      ))}
    </div>
  );
}

/**
 * Bande de papier déchiré : du papier crème recouvre la bande, puis se déchire et s'enroule de gauche à droite
 * pour la révéler (quand elle arrive à l'écran). Le contenu (texte ou carte) est dans la bande.
 */
function TornBand({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOpen(true);
          obs.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} className={`vl-band ${open ? 'is-open' : ''} ${className}`}>
      <span className="vl-band-edge is-top" aria-hidden="true" />
      <div className="vl-band-body">{children}</div>
      <span className="vl-band-edge is-bottom" aria-hidden="true" />
      {/* Le papier qui recouvre la bande, et son rouleau qui avance pendant qu'il se déchire */}
      <span className="vl-band-cover" aria-hidden="true">
        <i />
      </span>
    </div>
  );
}

/** Photos : une galerie qui défile à l'horizontale, chaque photo dans un passe-partout crème filet d'or */
function Gallery({ photos, focus, title }: { photos: string[]; focus?: Record<string, string>; title: string }) {
  const { t } = useInviteText();
  const track = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(0);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => {
      const items = Array.from(el.children) as HTMLElement[];
      const mid = el.scrollLeft + el.clientWidth / 2;
      let best = 0;
      let bestD = Infinity;
      items.forEach((it, i) => {
        const d = Math.abs(it.offsetLeft + it.offsetWidth / 2 - mid);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });
      setCur(best);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);
  const go = (i: number) => {
    const el = track.current;
    const it = el?.children[Math.max(0, Math.min(photos.length - 1, i))] as HTMLElement | undefined;
    if (el && it) el.scrollTo({ left: it.offsetLeft - (el.clientWidth - it.offsetWidth) / 2, behavior: 'smooth' });
  };
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    <section data-sp className="vl-sec vl-wine vl-gallery-sec">
      <Bubbles count={14} seed={71} className="is-soft" />
      <div className="vl-inner">
        <Reveal>
          <h2 className="vl-title is-light">
            <Words text={title} />
          </h2>
          <Rule light />
        </Reveal>
      </div>
      <Reveal className="vl-gallery-reveal">
        <div className="vl-gallery" ref={track}>
          {photos.map((src, i) => (
            <figure key={src} className={`vl-photo ${i === cur ? 'is-active' : ''}`} style={{ '--i': i } as React.CSSProperties}>
              <span className="vl-photo-mat">
                <FocusImg src={src} focus={focus?.[src]} className="vl-photo-img" alt="" />
              </span>
              <figcaption>{pad(i + 1)}</figcaption>
            </figure>
          ))}
        </div>
      </Reveal>
      {photos.length > 1 && (
        <div className="vl-gallery-nav">
          <button type="button" className="vl-arrow" onClick={() => go(cur - 1)} disabled={cur === 0} aria-label={t.prevPhoto}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <span className="vl-gallery-count">
            {pad(cur + 1)}
            <i aria-hidden="true" />
            {pad(photos.length)}
          </span>
          <button type="button" className="vl-arrow" onClick={() => go(cur + 1)} disabled={cur === photos.length - 1} aria-label={t.nextPhoto}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      )}
    </section>
  );
}

/** Mouvement lié au défilement : chaque [data-sp] reçoit --sp (-1 sous l'écran → 1 au-dessus) pour la parallaxe */
function useScrollMotion() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      document.querySelectorAll<HTMLElement>('.tpl-velours [data-sp]').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) return;
        const p = Math.max(-1, Math.min(1, (vh / 2 - (r.top + r.height / 2)) / vh));
        el.style.setProperty('--sp', p.toFixed(3));
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
}

export default function VeloursPage({ event, plan, guest, preview = false }: TemplateProps) {
  const { c, t, d, lang } = useInvite(event.content);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [cheers, setCheers] = useState(0);
  useScrollMotion();

  const deadlinePassed = c.rsvpDeadline ? new Date(c.rsvpDeadline).getTime() < Date.now() : false;
  const mapQuery = c.venue.mapQuery || `${c.venue.name}, ${c.venue.address}`;
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const photos = realPhotos(c.gallery);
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
    if (status === 'yes') setCheers((b) => b + 1);
  };

  return (
    <main className="tpl-velours">
      {/* Ouverture : l'enveloppe bordeaux à dentelle ; son rabat s'ouvre et la carte en sort */}
      <Envelope
        recipient={guest?.name}
        onOpen={startMusic}
        hint={t.envelopeVelvet}
        decoration={
          <>
            <span className="vl-env-glow" />
            <Bubbles count={20} seed={5} />
          </>
        }
      />

      {cheers > 0 && <Cheers key={cheers} seed={cheers + 11} />}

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

      {/* Accueil : le velours, la lumière derrière ; le faire-part crème dans le cadre fleuri */}
      <section data-sp className="vl-hero">
        <span className="vl-hero-bg" aria-hidden="true" />
        <span className="vl-hero-light" aria-hidden="true" />
        <Bubbles count={26} seed={9} />
        <div className="vl-hero-inner">
          <div className="vl-hero-frame vl-in" style={{ '--i': 0 } as React.CSSProperties}>
            <Img name="frame-card.webp" className="vl-hero-frame-img" />
            <div className="vl-hero-text">
              <p className="vl-hero-kicker vl-in" style={{ '--i': 2 } as React.CSSProperties}>
                {t.youreInvited}
              </p>
              <h1 className="vl-hero-name vl-in" style={{ '--i': 3 } as React.CSSProperties}>
                {c.hosts.map((h, i) => (
                  <span key={i}>
                    {i > 0 && <span className="vl-amp">&amp;</span>}
                    {h}
                  </span>
                ))}
              </h1>
              {c.headline && (
                <p className="vl-hero-headline vl-in" style={{ '--i': 4.2 } as React.CSSProperties}>
                  {c.headline}
                </p>
              )}
              <p className="vl-hero-date vl-in" style={{ '--i': 5 } as React.CSSProperties}>
                <span>{d.long(c.date)}</span>
              </p>
            </div>
          </div>
        </div>
        <a className="vl-scroll vl-in" style={{ '--i': 6.5 } as React.CSSProperties} href="#vl-hello">
          <span>{t.discover}</span>
          <i aria-hidden="true" />
        </a>
      </section>

      {/* Mot d'accueil : la page crème se déchire et dévoile la bande bordeaux */}
      <section data-sp className="vl-sec vl-cream vl-hello" id="vl-hello">
        <Img name="flower-a.webp" className="vl-flower vl-flower-tl" />
        <div className="vl-inner">
          <Reveal>
            <h2 className="vl-title">
              <Words text={t.dearGuests} />
            </h2>
            <Rule />
            {c.hostsFull?.some(Boolean) && <p className="vl-fullnames">{c.hostsFull.filter(Boolean).join('  &  ')}</p>}
          </Reveal>
        </div>
        <TornBand className="vl-hello-band">
          {c.intro && <p className="vl-band-intro">{c.intro}</p>}
          <div className="vl-facts">
            <div className="vl-fact">
              <Icon name="calendar" />
              <span className="vl-fact-label">{d.dayName(c.date)}</span>
              <span className="vl-fact-value">{d.dayMonthYear(c.date)}</span>
            </div>
            <div className="vl-fact">
              <Icon name="clock" />
              <span className="vl-fact-label">{t.at}</span>
              <span className="vl-fact-value">{d.time(c.date)}</span>
            </div>
            <div className="vl-fact">
              <Icon name="pin" />
              <span className="vl-fact-label">{c.city || t.venue}</span>
              <span className="vl-fact-value">{c.venue.name}</span>
            </div>
          </div>
        </TornBand>
        {c.quote?.text && (
          <div className="vl-inner">
            <Reveal className="vl-quote">
              <Quote text={c.quote.text} author={c.quote.author} />
            </Reveal>
          </div>
        )}
      </section>

      {/* Levons nos verres : la date et le temps qui reste, sur le satin et les coupes de champagne */}
      <section data-sp className="vl-sec vl-toast">
        <span className="vl-toast-bg" aria-hidden="true" />
        <span className="vl-toast-shine" aria-hidden="true" />
        <Bubbles count={18} seed={27} className="vl-toast-bubbles" />
        <div className="vl-inner">
          <Reveal className="vl-toast-card">
            <p className="vl-kicker is-light">{t.raiseGlass}</p>
            <p className="vl-big-date">
              <span className="vl-big-day">{cal.day}</span>
              <span className="vl-big-rest">
                <span>{d.dayName(c.date)}</span>
                <span>
                  {cal.monthName} {cal.year}
                </span>
              </span>
            </p>
            <p className="vl-toast-time">
              {d.time(c.date)} · {c.venue.name}
            </p>
            <Rule light />
            <p className="vl-cd-kicker">{t.untilParty}</p>
            <Countdown date={c.date} />
            <a className="vl-btn is-ghost" href={calendarUrl(c)} target="_blank" rel="noreferrer">
              <Icon name="calendar" />
              {t.addToCalendar}
            </a>
          </Reveal>
        </div>
      </section>

      {/* Photos */}
      {photos.length > 0 && <Gallery photos={photos} focus={c.photoFocus} title={t.moments(c.hosts.length > 1)} />}

      {/* Programme : la soirée heure par heure, sur papier crème, reliée par un fil d'or */}
      {c.program.length > 0 && (
        <section data-sp className="vl-sec vl-cream vl-program-sec">
          <Img name="flower-a.webp" className="vl-flower vl-flower-r" />
          <div className="vl-inner">
            <Reveal>
              <p className="vl-kicker">{t.programSub(c.hosts.length > 1)}</p>
              <h2 className="vl-title">
                <Words text={t.theProgram} />
              </h2>
              <Rule />
            </Reveal>
            <ol className="vl-steps">
              {c.program.map((p, i) => (
                <li key={`${p.time}-${p.title}-${i}`} className="vl-step-li">
                  <Reveal delay={i * 110} className="vl-step">
                    <span className="vl-step-time">{p.time}</span>
                    <span className="vl-step-dot" aria-hidden="true">
                      {p.icon ? <ProgramIcon name={p.icon} size={16} strokeWidth={1.4} /> : null}
                    </span>
                    <span className="vl-step-body">
                      <span className="vl-step-title">{p.title}</span>
                      {p.place && <span className="vl-step-place">{p.place}</span>}
                      {p.description && <span className="vl-step-desc">{p.description}</span>}
                    </span>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Famille */}
      {c.family && c.family.length > 0 && (
        <section data-sp className="vl-sec vl-cream vl-family-sec">
          <div className="vl-inner">
            <Reveal>
              <h2 className="vl-title">
                <Words text={t.families(c.hosts.length > 1)} />
              </h2>
              <Rule />
            </Reveal>
            <Family members={c.family} />
          </div>
        </section>
      )}

      {/* Histoire */}
      {c.story && c.story.length > 0 && (
        <section data-sp className="vl-sec vl-wine vl-story-sec">
          <div className="vl-inner">
            <Reveal>
              <h2 className="vl-title is-light">
                <Words text={storyTitle(event.type, c.hosts, lang)} />
              </h2>
              <Rule light />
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

      {/* Lieu : la carte apparaît dans une déchirure du papier crème */}
      <section data-sp className="vl-sec vl-cream vl-venue-sec">
        <div className="vl-inner">
          <Reveal>
            <p className="vl-kicker">{c.city || t.venue}</p>
            <h2 className="vl-title">
              <Words text={t.venue} />
            </h2>
            <Rule />
          </Reveal>
        </div>
        <TornBand className="vl-map-band">
          <iframe title={`${t.map} : ${c.venue.name}`} src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=14&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </TornBand>
        <div className="vl-inner">
          <Reveal className="vl-venue-card">
            <p className="vl-venue">{c.venue.name}</p>
            <p className="vl-venue-address">{c.venue.address}</p>
            <a className="vl-btn" href={mapsLink} target="_blank" rel="noreferrer">
              <Icon name="pin" />
              {t.directions}
            </a>
          </Reveal>
        </div>
      </section>

      {/* Tenue */}
      {c.dressCode && (
        <section data-sp className="vl-sec vl-wine section-dress vl-dress-sec">
          <Bubbles count={12} seed={83} className="is-soft" />
          <div className="vl-inner">
            <Reveal>
              <p className="vl-kicker is-light">{t.dressWanted}</p>
              <h2 className="vl-title is-light">
                <Words text={t.dressCode} />
              </h2>
              <Rule light />
              <DressCode text={c.dressCode.text} colors={c.dressCode.colors} photos={c.dressCode.photos} fabrics={c.dressCode.fabrics} focus={c.photoFocus} />
            </Reveal>
          </div>
        </section>
      )}

      {/* Cadeaux et réponse : cartes crème sur le velours, fleurs posées aux coins */}
      <section data-sp className="vl-sec vl-velvet vl-rsvp-sec" id="rsvp">
        <span className="vl-velvet-bg" aria-hidden="true" />
        <Bubbles count={16} seed={41} className="is-soft" />
        <div className="vl-inner">
          {c.gifts && (
            <Reveal className="vl-card vl-gift">
              <h2 className="vl-title">
                <Words text={t.gifts} />
              </h2>
              <Rule />
              <p className="vl-text">{c.gifts.text}</p>
              {c.gifts.details && <p className="gift-details">{c.gifts.details}</p>}
            </Reveal>
          )}
          <Reveal className="vl-card vl-rsvp" delay={120}>
            <Img name="flower-a.webp" className="vl-card-flower is-tl" />
            <Img name="flower-a.webp" className="vl-card-flower is-br" />
            <h2 className="vl-title">
              <Words text={plan.rsvp ? t.rsvpLong : t.question} />
            </h2>
            <Rule />
            {c.rsvpDeadline && plan.rsvp && (
              <p className="vl-muted">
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
              <p className="vl-text">{t.rsvpViaLink}</p>
            ) : (
              <div className="contacts">
                {(c.contacts ?? []).map((ct) => (
                  <a key={ct.phone} className="vl-btn" href={`https://wa.me/${ct.phone}`} target="_blank" rel="noreferrer">
                    WhatsApp {ct.name}
                  </a>
                ))}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* Fin : le velours en lumière, le prénom à l'encre de champagne */}
      <footer data-sp className="vl-closing">
        <span className="vl-closing-bg" aria-hidden="true" />
        <Bubbles count={24} seed={51} />
        <div className="vl-inner">
          <Reveal className="vl-closing-reveal">
            <p className="vl-closing-text">{c.closing ?? t.closing}</p>
            <p className="vl-closing-name">
              {c.hosts.map((h, i) => (
                <span key={i}>
                  {i > 0 && <span className="vl-amp">&amp;</span>}
                  {h}
                </span>
              ))}
            </p>
            <p className="vl-closing-date">{d.dots(c.date)}</p>
          </Reveal>
        </div>
        <p className="vl-made-with">
          {t.madeWith} <strong>Blessed Invite</strong>
        </p>
      </footer>
    </main>
  );
}
