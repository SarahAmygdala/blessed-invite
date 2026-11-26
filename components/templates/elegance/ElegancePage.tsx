'use client';
import { useRef, useState } from 'react';
import Countdown from '@/components/invite/Countdown';
import Envelope from '@/components/invite/Envelope';
import Ornament from '@/components/invite/Ornament';
import Reveal from '@/components/invite/Reveal';
import RsvpForm from '@/components/invite/RsvpForm';
import Gallery from '@/components/invite/Gallery';
import DressCode from '@/components/invite/DressCode';
import Quote from '@/components/invite/Quote';
import Family from '@/components/invite/Family';
import { eventTitle, formatLongDate, formatTime, initials } from '@/lib/format';
import { storyCopy } from '@/lib/story';
import ProgramIcon from '@/components/invite/ProgramIcon';
import FallingPetals from '@/components/invite/FallingPetals';
import FocusImg from '@/components/invite/FocusImg';
import SeeMore from '@/components/invite/SeeMore';
import type { TemplateProps } from '../types';
import './elegance.css';

const IMG = '/templates/roses';

/** Rose décorative (image détourée), placée par la classe CSS */
const Rose = ({ className, stem = false }: { className: string; stem?: boolean }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img className={`deco ${className}`} src={`${IMG}/${stem ? 'rose-stem' : 'rose'}.webp`} alt="" aria-hidden="true" loading="lazy" decoding="async" />
);

/** Ruban en forme de cœur, dessiné en SVG */
const Ribbon = () => (
  <svg className="ribbon" viewBox="0 0 600 150" aria-hidden="true">
    <defs>
      <linearGradient id="rb" x1="0" x2="1">
        <stop offset="0" stopColor="#c8102e" />
        <stop offset="0.5" stopColor="#8e0d1d" />
        <stop offset="1" stopColor="#c8102e" />
      </linearGradient>
    </defs>
    <path
      d="M10 112 C 50 72, 85 72, 120 100 S 190 132, 235 104 C 262 88, 282 106, 300 124 C 246 92, 232 26, 272 22 C 290 20, 299 36, 300 50 C 301 36, 310 20, 328 22 C 368 26, 354 92, 300 124 C 322 140, 372 128, 412 102 S 530 70, 590 96"
      pathLength={1}
      fill="none"
      stroke="url(#rb)"
      strokeWidth="5"
      strokeLinecap="round"
    />
  </svg>
);

const TZ = 'Indian/Antananarivo';

/** 20.03.2027 */
function numericDate(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: TZ }).replace(/\//g, '.');
}

/** « samedi » */
function weekday(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', { weekday: 'long', timeZone: TZ });
}

/** Lien « Ajouter à Google Agenda » (début à l'heure de l'événement, 6 h de durée) */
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

/**
 * Modèle « Pétales » (identifiant technique : elegance) : rouge profond et papier blanc déchiré, roses et pétales.
 * Les sections alternent rouge (is-red) et papier (is-paper) ; deux sections de même couleur se fondent.
 * Les sections vides sont masquées.
 */
export default function ElegancePage({ event, plan, guest, preview = false }: TemplateProps) {
  const c = event.content;
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  const title = eventTitle(c.hosts);
  const monogram = initials(c.hosts);
  const deadlinePassed = c.rsvpDeadline ? new Date(c.rsvpDeadline).getTime() < Date.now() : false;
  const mapQuery = c.venue.mapQuery || `${c.venue.name}, ${c.venue.address}`;
  const hasIcons = c.program.some((p) => p.icon);
  // Photo du couple pour le fond de l'accueil : la 1re vraie photo de la galerie (pas les illustrations de démo)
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
    <main className="tpl-elegance">
      <Envelope recipient={guest?.name} monogram={monogram} label="Touchez l’enveloppe pour l’ouvrir" onOpen={startMusic} />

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

      {/* Accueil : photo du couple (ou papier), prénoms, citation. Apparition en cascade à l'ouverture de l'enveloppe */}
      <section className={`sec is-paper hero ${heroPhoto ? 'has-photo' : ''}`}>
        {/* Photo du couple en fond (1re photo de la galerie), voilée pour que le texte reste lisible */}
        {heroPhoto && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {/* Grand écran : la même photo, floutée, remplit les côtés ; la photo nette est affichée entière au centre */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="hero-photo-blur" src={heroPhoto} alt="" aria-hidden="true" />
            <FocusImg className="hero-photo" src={heroPhoto} focus={c.photoFocus?.[heroPhoto]} anchor={[0.5, 0.3]} fallback="50% 20%" aria-hidden="true" fetchPriority="high" />
            <span className="hero-veil" aria-hidden="true" />
          </>
        )}
        {/* Pétales du fond, qui tombent */}
        <FallingPetals count={heroPhoto ? 9 : 14} seed={11} />
        <div className="sec-inner hero-inner">
          {!heroPhoto && <Rose className="hero-stem" stem />}
          <p className="hero-kicker hero-in" style={{ '--i': 0 } as React.CSSProperties}>
            <span>{c.headline}</span>
          </p>
          <h1 className="hero-names hero-in" style={{ '--i': 1 } as React.CSSProperties}>
            {c.hosts.map((h, i) => (
              <span key={h}>
                {i > 0 && <span className="hero-amp">&amp;</span>}
                {h}
              </span>
            ))}
          </h1>
          {c.hostsFull?.some(Boolean) && (
            <p className="hero-fullnames hero-in" style={{ '--i': 2 } as React.CSSProperties}>
              {c.hostsFull.filter(Boolean).join('  &  ')}
            </p>
          )}
          {/* Citation (la grande date est dans la section suivante) */}
          {c.quote?.text && (
            <div className="hero-quote hero-in" style={{ '--i': 3 } as React.CSSProperties}>
              <Quote text={c.quote.text} author={c.quote.author} />
            </div>
          )}

        </div>
        <Rose className="hero-rose hero-rose-1" />
        <Rose className="hero-rose hero-rose-2" />
      </section>

      {/* Mot d'accueil, date, compte à rebours et ajout à l'agenda */}
      <section className="sec is-red save-date" id="bienvenue">
        <div className="sec-inner">
          <Reveal>
            {guest && <p className="dear">Cher(s) {guest.name},</p>}
            <p className="intro">{c.intro}</p>
          </Reveal>
          <Reveal delay={120}>
            <div className="date-card">
              <p className="date-kicker">Rendez-vous le</p>
              <p className="date-day">{weekday(c.date)}</p>
              <p className="big-date">{numericDate(c.date)}</p>
              <p className="big-time">
                <span>à</span> {formatTime(c.date)}
              </p>
              <p className="date-place">
                {c.venue.name} · {c.city}
              </p>
            </div>
          </Reveal>
          <Reveal delay={220}>
            <p className="countdown-kicker">Plus que</p>
            <Countdown date={c.date} />
          </Reveal>
          <Reveal delay={300}>
            <a className="btn btn-primary cal-btn" href={calendarUrl(event)} target="_blank" rel="noreferrer">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                <rect x="3.5" y="5" width="17" height="15" rx="2" />
                <path d="M3.5 10h17M8 3v4M16 3v4M12 13.5v4M10 15.5h4" />
              </svg>
              Ajouter à mon agenda
            </a>
          </Reveal>
        </div>
      </section>

      {/* Membres de la famille */}
      {c.family && c.family.length > 0 && (
        <section className="sec is-paper">
          <div className="sec-inner">
            <Reveal>
              <h2 className="section-title">{c.hosts.length > 1 ? 'Nos familles' : 'La famille'}</h2>
              <Ornament />
            </Reveal>
            <Family members={c.family} />
          </div>
        </section>
      )}

      {/* Histoire : « Notre histoire » pour un couple, « Mon parcours », « L’histoire de … » sinon */}
      {c.story && c.story.length > 0 && (
        <section className="sec is-red">
          <div className="sec-inner">
            <Reveal>
              <h2 className="section-title">{storyCopy(event.type, c.hosts).title}</h2>
              <Ornament />
            </Reveal>
            {/* Histoire longue : repliée, avec « Voir la suite » */}
            <SeeMore maxHeight={520}>
              <div className="story">
                {c.story.map((s, i) => (
                  <Reveal key={i} delay={i * 120} className="story-item">
                    <span className="story-dot" />
                    {s.title && <h3>{s.title}</h3>}
                    <p>{s.text}</p>
                  </Reveal>
                ))}
              </div>
            </SeeMore>
          </div>
        </section>
      )}

      {/* Photos (5 maximum) */}
      {c.gallery && c.gallery.length > 0 && (
        <section className="sec is-paper section-photos">
          <div className="sec-inner">
            <Reveal>
              <h2 className="section-title">{c.hosts.length > 1 ? 'Nos moments' : 'En images'}</h2>
              <Ornament />
            </Reveal>
            <Gallery photos={c.gallery} focus={c.photoFocus} />
          </div>
        </section>
      )}

      {/* Programme : ligne du temps, grandes heures */}
      {c.program.length > 0 && (
        <section className="sec is-red">
          <div className="sec-inner">
            <Rose className="program-rose" />
            <Reveal>
              <h2 className="section-title">Le programme</h2>
            </Reveal>
            <ol className={`program ${hasIcons ? 'has-icons' : ''}`}>
              {c.program.map((p, i) => (
                <Reveal key={`${p.time}-${p.title}`} delay={i * 120}>
                  <li className="program-item">
                    {hasIcons && (
                      <span className={`program-icon ${p.icon ? '' : 'is-empty'}`}>
                        <ProgramIcon name={p.icon} size={20} strokeWidth={1.5} />
                      </span>
                    )}
                    <div className="program-body">
                      <span className="program-time">{p.time}</span>
                      <h3>{p.title}</h3>
                      {p.place && <p className="program-place">{p.place}</p>}
                      {p.description && <p className="program-desc">{p.description}</p>}
                    </div>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Lieu */}
      <section className="sec is-paper">
        <div className="sec-inner">
          <Rose className="venue-rose" />
          <Reveal>
            <h2 className="section-title">Le lieu</h2>
            <Ornament />
            <p className="venue-name">{c.venue.name}</p>
            <p className="venue-address">{c.venue.address}</p>
            <p className="venue-time">à partir de {formatTime(c.date)}</p>
          </Reveal>
          <Reveal delay={150}>
            <div className="map">
              <iframe
                title={`Carte : ${c.venue.name}`}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=14&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <a className="btn btn-primary" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`} target="_blank" rel="noreferrer">
              Itinéraire
            </a>
          </Reveal>
        </div>
      </section>

      {/* Dress code : texte, palette, 2 photos d'inspiration */}
      {c.dressCode && (
        <section className="sec is-paper section-dress">
          <div className="sec-inner">
            <Reveal>
              {/* Carte « faire-part » : double filet rouge, petite rose sur tige posée dans le coin */}
              <div className="dc-card">
                <p className="dc-kicker">Tenue souhaitée</p>
                <h2 className="section-title">Dress code</h2>
                {/* Petite rose couchée sous le titre, en guise de séparateur */}
                <span className="dc-rose-wrap" aria-hidden="true">
                  <Rose className="dc-rose" stem />
                </span>
                <DressCode text={c.dressCode.text} colors={c.dressCode.colors} photos={c.dressCode.photos} focus={c.photoFocus} />
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* Cadeaux */}
      {c.gifts && (
        <section className="sec is-red">
          <div className="sec-inner">
            <Reveal>
              <h2 className="section-title">Cadeaux</h2>
              <Ornament />
              <p className="intro">{c.gifts.text}</p>
              {c.gifts.details && <p className="gift-details">{c.gifts.details}</p>}
            </Reveal>
          </div>
        </section>
      )}

      {/* RSVP — selon l'offre */}
      <section className="sec is-paper section-rsvp" id="rsvp">
        <FallingPetals count={8} seed={17} className="fp-soft" />
        <div className="sec-inner">
          <Reveal>
            <p className="rsvp-date">{numericDate(c.date)}</p>
            <h2 className="section-title">{plan.rsvp ? 'Confirmez votre présence' : 'Une question ?'}</h2>
            <Ornament />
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
                {/* Aperçu : formulaire d'exemple, comme le verra un invité (aucune réponse enregistrée) */}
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
              <p className="intro">
                La confirmation se fait depuis le lien personnel que vous avez reçu
                {c.rsvpDeadline ? `, avant le ${formatLongDate(c.rsvpDeadline)}.` : '.'}
              </p>
            ) : (
              <Contacts contacts={c.contacts} />
            )}
          </Reveal>
        </div>
      </section>

      <footer className="sec is-paper closing">
        <FallingPetals count={8} seed={23} />
        <div className="sec-inner">
          <Reveal className="closing-card">
            <p className="closing-kicker">Merci</p>
            <p className="closing-text">{c.closing ?? 'Avec toute notre affection'}</p>
            <p className="closing-names">{title}</p>
            {/* Le ruban se dessine quand la section apparaît */}
            <Ribbon />
            <p className="closing-date">
              <span>{numericDate(c.date)}</span>
              <i aria-hidden="true" />
              <span>{c.city}</span>
            </p>
            <a className="closing-top" href="#" onClick={(e) => (e.preventDefault(), window.scrollTo({ top: 0, behavior: 'smooth' }))}>
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="m6 15 6-6 6 6" />
              </svg>
              Revoir l’invitation
            </a>
          </Reveal>
        </div>
        <div className="closing-roses" aria-hidden="true">
          <Rose className="closing-rose closing-rose-1" />
          <Rose className="closing-rose closing-rose-2" />
          <Rose className="closing-rose closing-rose-3" />
        </div>
        <p className="made-with">
          Invitation créée avec amour par <strong>Blessed Invite</strong>
        </p>
      </footer>
    </main>
  );
}

function Contacts({ contacts }: { contacts?: { name: string; phone: string }[] }) {
  if (!contacts?.length) return null;
  return (
    <div className="contacts">
      {contacts.map((ct) => (
        <a key={ct.phone} className="btn btn-primary" href={`https://wa.me/${ct.phone}`} target="_blank" rel="noreferrer">
          WhatsApp {ct.name}
        </a>
      ))}
    </div>
  );
}
