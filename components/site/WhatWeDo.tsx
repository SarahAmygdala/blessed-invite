'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { formatAr } from '@/lib/plans';
import { LANGS, LANG_SHORT, LANG_NAME, inviteDict, type Lang } from '@/lib/i18n/invite';
import { TESTIMONIALS } from '@/lib/testimonials';

/**
 * « Ce que nous faisons » : le voyage d'une invitation, du premier clic au jour J.
 * Un fil d'or descend avec la lecture ; chaque étape s'allume quand on l'atteint
 * et montre le vrai écran correspondant (captures de l'espace de démonstration, public/how).
 */

const STEPS = [
  {
    k: 'compose',
    img: '/how/1-editeur.webp',
    pos: '62%',
    alt: 'L’éditeur de l’espace client : chaque rubrique de l’invitation se modifie, avec un aperçu',
    plan: 'Toutes les offres',
    title: 'Nous composons votre invitation',
    text: 'Vous choisissez un modèle et vous nous donnez vos textes, vos photos et votre musique. Nous mettons tout en page et en mouvement.',
  },
  {
    k: 'send',
    img: '/how/2-invitation.webp',
    pos: '55%',
    alt: 'L’invitation reçue par un invité : une enveloppe à son nom, à ouvrir d’un geste',
    plan: 'Toutes les offres',
    title: 'Chaque invité reçoit son lien',
    text: 'Un seul lien pour tout le monde, ou un lien personnel à son nom. Il s’ouvre sur WhatsApp, sans application à installer.',
  },
  {
    k: 'rsvp',
    img: '/how/3-reponses.webp',
    pos: '64%',
    alt: 'La liste des invités : qui a ouvert, qui vient, combien de places',
    plan: 'Dès l’offre RSVP',
    title: 'Les réponses arrivent en direct',
    text: 'Dans votre espace, vous voyez qui a ouvert l’invitation, qui vient, combien de places sont confirmées.',
  },
  {
    k: 'tables',
    img: '/how/4-tables.webp',
    pos: '56%',
    alt: 'Le plan de table : les tables et les invités à placer',
    plan: 'Offre Premium',
    title: 'Vous placez vos invités',
    text: 'Vous créez vos tables et vous y glissez vos invités. Chacun retrouve sa table sur son invitation.',
  },
  {
    k: 'scan',
    img: '/how/5-billet.webp',
    pos: '42%',
    alt: 'Le billet d’entrée d’un invité, avec son QR code, son nombre de places et sa table',
    plan: 'Offre Premium',
    title: 'Le jour J, les entrées sont fluides',
    text: 'Chaque invité présente son billet QR code. Un téléphone suffit pour contrôler les entrées.',
  },
] as const;

type Votes = { yes: number; no: number };

/** Un chiffre qui monte de 0 à sa valeur quand il devient visible */
function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLElement>(null);
  const [n, setN] = useState(to);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setN(0);
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const k = Math.min(1, (t - t0) / 1400);
        setN(Math.round(to * (1 - Math.pow(1 - k, 3))));
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to]);
  return <strong ref={ref}>{n}</strong>;
}

/** Paillettes d'or qui flottent lentement dans le fond de la section */
function Sparks() {
  return (
    <span className="s-wwd-sparks" aria-hidden="true">
      {Array.from({ length: 22 }, (_, i) => (
        <i
          key={i}
          style={
            {
              left: `${(i * 37) % 100}%`,
              top: `${(i * 53) % 100}%`,
              '--d': `${8 + (i % 7) * 2}s`,
              '--dl': `${-(i % 9) * 1.3}s`,
              '--s': `${2 + (i % 3)}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </span>
  );
}

/** Le vrai écran de l'étape, dans un petit téléphone ; au survol, l'écran défile */
function Shot({ src, alt, pos }: { src: string; alt: string; pos: string }) {
  return (
    <span className="s-wwd-shot" style={{ ['--pos' as string]: `50% ${pos}` }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} loading="lazy" decoding="async" />
    </span>
  );
}

export default function WhatWeDo({ id }: { id?: string }) {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [votes, setVotes] = useState<Votes>({ yes: 0, no: 0 });
  const [lang, setLang] = useState<Lang>('fr');
  const deviceRef = useRef<HTMLDivElement>(null);
  const tilt = (e: React.MouseEvent<HTMLElement>) => {
    const d = deviceRef.current;
    if (!d) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    d.style.setProperty('--rx', `${(-y * 10).toFixed(2)}deg`);
    d.style.setProperty('--ry', `${(x * 14).toFixed(2)}deg`);
    d.style.setProperty('--gx', `${(50 + x * 80).toFixed(0)}%`);
  };
  const untilt = () => {
    const d = deviceRef.current;
    if (!d) return;
    d.style.setProperty('--rx', '0deg');
    d.style.setProperty('--ry', '0deg');
  };
  // Les points sous le téléphone : un clic amène l'étape au centre de l'écran
  const goTo = (i: number) => ref.current?.querySelectorAll<HTMLElement>('.s-wwd-step')[i]?.scrollIntoView({ behavior: 'smooth', block: 'center' });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Le fil d'or avance avec la lecture de la section
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.max(0, Math.min(1, (vh * 0.6 - r.top) / Math.max(1, r.height - vh * 0.3)));
      el.style.setProperty('--p', p.toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    // Chaque étape s'allume quand elle entre à l'écran
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add('is-on');
        }),
      { threshold: 0.45 },
    );
    el.querySelectorAll('.s-wwd-step, .s-wwd-facts, .s-wwd-head').forEach((n) => io.observe(n));
    // L'étape au milieu de l'écran pilote le téléphone fixe
    const mid = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
        }),
      { rootMargin: '-45% 0px -45% 0px' },
    );
    el.querySelectorAll('.s-wwd-step').forEach((n) => mid.observe(n));
    // Hors de l'écran, les petites scènes s'arrêtent (batterie des téléphones)
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('is-in', e.isIntersecting)));
    el.querySelectorAll('.s-wwd-step, .s-wwd-stage').forEach((n) => seen.observe(n));
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
      io.disconnect();
      mid.disconnect();
      seen.disconnect();
    };
  }, []);

  return (
    <section className="s-wwd" id={id} ref={ref} aria-labelledby="s-wwd-title">
      <div className="s-wwd-glow" aria-hidden="true" />
      <Sparks />
      <header className="s-wwd-head">
        <p className="s-wwd-kicker">
          <i aria-hidden="true" />
          Ce que nous faisons
          <i aria-hidden="true" />
        </p>
        <h2 id="s-wwd-title">
          Une invitation qui <em>vit</em>,<br />
          du premier clic au jour J
        </h2>
        <p className="s-wwd-lead">Bien plus qu’une image envoyée : une page animée, à votre nom, qui accompagne vos invités jusqu’à la porte.</p>
      </header>

      <div className="s-wwd-body">
      <div className="s-wwd-track">
      <span className="s-wwd-thread" aria-hidden="true">
        <i />
      </span>
      <ol className="s-wwd-steps">
        {STEPS.map((s, i) => (
          <li key={s.k} data-i={i} data-active={active === i} className={`s-wwd-step ${i % 2 ? 'is-right' : 'is-left'}`}>
            <span className="s-wwd-node" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <div className="s-wwd-box">
              <Shot src={s.img} alt={s.alt} pos={s.pos} />
              <div className="s-wwd-copy">
                <span className="s-wwd-num" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className={`s-wwd-plan ${s.plan.includes('Premium') ? 'is-premium' : s.plan.includes('RSVP') ? 'is-rsvp' : ''}`}>{s.plan}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                {s.k === 'rsvp' && (
                  <div className="s-wwd-vote" role="group" aria-label="Essayez : répondez comme un invité (rien n'est envoyé)">
                    <button type="button" onClick={() => setVotes((v) => ({ ...v, yes: v.yes + 1 }))}>
                      Je viens
                    </button>
                    <button type="button" className="is-no" onClick={() => setVotes((v) => ({ ...v, no: v.no + 1 }))}>
                      Je ne viens pas
                    </button>
                    <span aria-live="polite">
                      {votes.yes + votes.no > 0 ? `${42 + votes.yes} viennent · rien n’est envoyé` : 'Essayez : rien n’est envoyé'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>
      </div>
      {/* Grand écran : le téléphone reste à l'écran et montre l'étape en cours */}
      <aside className="s-wwd-stage" onMouseMove={tilt} onMouseLeave={untilt}>
        <div className="s-wwd-device" ref={deviceRef} aria-hidden="true">
          <span className="s-wwd-glare" />
          {STEPS.map((s, i) => (
            <div key={s.k} className={`s-wwd-screen-wrap ${active === i ? 'is-active' : ''}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="s-wwd-screen-img" src={s.img} alt="" loading="lazy" decoding="async" />
            </div>
          ))}
        </div>
        <span key={active} aria-hidden="true" className={`s-wwd-stage-plan ${STEPS[active].plan.includes('Premium') ? 'is-premium' : STEPS[active].plan.includes('RSVP') ? 'is-rsvp' : ''}`}>
          {STEPS[active].plan}
        </span>
        <p className="s-wwd-stage-cap" aria-hidden="true">
          <b>{String(active + 1).padStart(2, '0')}</b> {STEPS[active].title}
        </p>
        <span className="s-wwd-dots">
          {STEPS.map((st, i) => (
            <button key={st.k} type="button" className={i === active ? 'is-active' : i < active ? 'is-done' : ''} onClick={() => goTo(i)} aria-label={`Étape ${i + 1} : ${st.title}`} aria-current={i === active ? 'step' : undefined} />
          ))}
        </span>
      </aside>
      </div>

      <div className="s-wwd-facts">
        <div className="s-wwd-lang">
          <CountUp to={3} />
          <span>langues, au choix de chaque invité</span>
          <span className="s-wwd-lang-pills" role="group" aria-label="Changer la langue de l'exemple">
            {LANGS.map((l) => (
              <button key={l} type="button" className={lang === l ? 'is-active' : ''} onClick={() => setLang(l)} aria-pressed={lang === l} title={LANG_NAME[l]}>
                {LANG_SHORT[l]}
              </button>
            ))}
          </span>
          <em key={lang} className="s-wwd-lang-line">
            {inviteDict(lang).youreInvited}
          </em>
        </div>
        <p>
          <CountUp to={200} />
          <span>invitations incluses avec RSVP et Premium</span>
        </p>
        <p>
          <CountUp to={0} />
          <span>application à installer pour vos invités</span>
        </p>
        <p>
          <CountUp to={1} />
          <span>paiement unique, dès {formatAr(60000)}</span>
        </p>
      </div>

      {TESTIMONIALS.length > 0 && (
        <figure className="s-wwd-quote">
          <blockquote>« {TESTIMONIALS[0].quote} »</blockquote>
          <figcaption>
            {TESTIMONIALS[0].name} · {TESTIMONIALS[0].event}
          </figcaption>
        </figure>
      )}

      <div className="s-wwd-cta">
        <p className="s-wwd-cta-title">
          Prêt à créer <em>la vôtre</em> ?
        </p>
        <p className="s-wwd-cta-text">Choisissez un modèle, nous nous occupons du reste.</p>
        <Link href="/commander" className="s-btn s-btn-gold">
          Créer mon invitation
        </Link>
        <Link href="/offres" className="s-btn s-btn-outline s-wwd-ghost">
          Comparer les offres
        </Link>
      </div>
    </section>
  );
}
