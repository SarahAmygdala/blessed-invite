'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { formatAr } from '@/lib/plans';
import { LANGS, LANG_SHORT, LANG_NAME, inviteDict, type Lang } from '@/lib/i18n/invite';
import { TESTIMONIALS } from '@/lib/testimonials';
import StepScene, { type Votes } from './StepScene';

/**
 * « Ce que nous faisons » : le voyage d'une invitation, du premier clic au jour J.
 * Sur téléphone, les étapes se balaient de gauche à droite comme des histoires ; à partir de 860 px :
 * un fil d'or descend avec la lecture ; chaque étape s'allume quand on l'atteint
 * et joue une petite scène qui l'explique : ce qui se passe, une flèche, le résultat (StepScene.tsx).
 */

const STEPS = [
  {
    k: 'compose',
    alt: 'Vos textes, vos photos et votre musique deviennent une invitation animée, affichée dans un téléphone',
    plan: 'Toutes les offres',
    title: 'Nous composons votre invitation',
    text: 'Vous choisissez un modèle et vous nous donnez vos textes, vos photos et votre musique. Nous mettons tout en page et en mouvement.',
  },
  {
    k: 'send',
    alt: 'Un message WhatsApp avec le lien de l’invitation ; l’invité l’ouvre et découvre une enveloppe à son nom',
    plan: 'Toutes les offres',
    title: 'Chaque invité reçoit son lien',
    text: 'Un seul lien pour tout le monde, ou un lien personnel à son nom. Il s’ouvre sur WhatsApp, sans application à installer.',
  },
  {
    k: 'rsvp',
    alt: 'Les invités répondent « Je viens » ou « Je ne viens pas » ; votre espace compte ceux qui viennent, les absents et ceux en attente',
    plan: 'Dès l’offre RSVP',
    title: 'Les réponses arrivent en direct',
    text: 'Dans votre espace, vous voyez qui a ouvert l’invitation, qui vient, combien de places sont confirmées.',
  },
  {
    k: 'tables',
    alt: 'Les invités sont placés autour de la table 3, et chacun voit « Votre table : Table 3 » sur son invitation',
    plan: 'Offre Premium',
    title: 'Vous placez vos invités',
    text: 'Vous créez vos tables et vous y glissez vos invités. Chacun retrouve sa table sur son invitation.',
  },
  {
    k: 'scan',
    alt: 'Le billet d’entrée d’un invité, avec son QR code, son nombre de places et sa table',
    plan: 'Offre Premium',
    title: 'Le jour J, les entrées sont fluides',
    text: 'Chaque invité présente son billet QR code. Un téléphone suffit pour contrôler les entrées.',
  },
] as const;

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

/** Les étapes sont-elles en bande à balayer (téléphone) ? */
const isStrip = (list: HTMLElement) => list.scrollWidth > list.clientWidth + 4;

export default function WhatWeDo({ id, children }: { id?: string; children?: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  // L'étape affichée par le téléphone fixe, et celle qu'il quitte (elle reste dessous pendant le passage)
  const [{ active, prev }, setStep] = useState({ active: 0, prev: -1 });
  const [near, setNear] = useState(false);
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
  const listRef = useRef<HTMLOListElement>(null);
  // Les points et les flèches : l'étape vient au centre de l'écran (ou de la bande qu'on balaie, sur téléphone)
  const goTo = (i: number) => {
    const list = listRef.current;
    const step = list?.children[i] as HTMLElement | undefined;
    if (!list || !step) return;
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    if (isStrip(list)) list.scrollTo({ left: step.offsetLeft - (list.clientWidth - step.offsetWidth) / 2, behavior });
    else step.scrollIntoView({ behavior, block: 'center' });
  };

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
    const approach = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setNear(true);
        approach.disconnect();
      },
      { rootMargin: '1200px 0px' },
    );
    approach.observe(el);
    // Chaque étape s'allume quand elle entre à l'écran
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add('is-on');
        }),
      { threshold: 0.45 },
    );
    el.querySelectorAll('.s-wwd-step, .s-wwd-facts, .s-wwd-head').forEach((n) => io.observe(n));
    const show = (i: number) => setStep((s) => (s.active === i ? s : { active: i, prev: s.active }));
    // Sur téléphone, l'étape en cours est celle qui est au centre de la bande
    const list = listRef.current;
    const onSwipe = () => {
      if (!list || !isStrip(list)) return;
      const mid = list.scrollLeft + list.clientWidth / 2;
      const gap = (c: Element) => Math.abs((c as HTMLElement).offsetLeft + (c as HTMLElement).offsetWidth / 2 - mid);
      const all = [...list.children];
      show(all.reduce((best, c, i) => (gap(c) < gap(all[best]) ? i : best), 0));
    };
    list?.addEventListener('scroll', onSwipe, { passive: true });
    // L'étape au milieu de l'écran pilote le téléphone fixe
    const mid = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting && !(list && isStrip(list))) show(Number((e.target as HTMLElement).dataset.i));
        }),
      { rootMargin: '-45% 0px -45% 0px' },
    );
    el.querySelectorAll('.s-wwd-step').forEach((n) => mid.observe(n));
    // Hors de l'écran, les petites scènes s'arrêtent (batterie des téléphones)
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('is-in', e.isIntersecting)));
    el.querySelectorAll('.s-wwd-step, .s-wwd-stage').forEach((n) => seen.observe(n));
    return () => {
      list?.removeEventListener('scroll', onSwipe);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
      approach.disconnect();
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
          Une invitation qui <em>vit</em>, <br />
          du premier clic au jour J
        </h2>
        <p className="s-wwd-lead">Bien plus qu’une image envoyée : une page animée, à votre nom, qui accompagne vos invités jusqu’à la porte.</p>
      </header>

      <div className="s-wwd-body">
      <div className="s-wwd-track">
      <span className="s-wwd-thread" aria-hidden="true">
        <i />
      </span>
      {/* Téléphone : la progression, comme sur des histoires, et deux flèches pour qui ne balaie pas */}
      <div className="s-wwd-nav" role="group" aria-label="Parcourir les étapes">
        <button type="button" className="s-wwd-arrow" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Étape précédente">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5M11 6l-6 6 6 6" />
          </svg>
        </button>
        <span className="s-wwd-bars-nav">
          {STEPS.map((st, i) => (
            <button key={st.k} type="button" className={i <= active ? 'is-done' : ''} onClick={() => goTo(i)} aria-label={`Étape ${i + 1} : ${st.title}`} aria-current={i === active ? 'step' : undefined} />
          ))}
        </span>
        <button type="button" className="s-wwd-arrow is-next" onClick={() => goTo(active + 1)} disabled={active === STEPS.length - 1} aria-label="Étape suivante">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </div>
      <ol className="s-wwd-steps" ref={listRef}>
        {STEPS.map((s, i) => (
          <li key={s.k} data-i={i} data-active={active === i} className={`s-wwd-step ${i % 2 ? 'is-right' : 'is-left'}`}>
            <span className="s-wwd-node" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <div className="s-wwd-box">
              <span className="s-wwd-shot">
                <StepScene k={s.k} alt={s.alt} votes={votes} near={near} />
                <span className="s-welcome-island" aria-hidden="true" />
              </span>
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
                      {votes.yes + votes.no > 0 ? `${2 + votes.yes} viennent, ${1 + votes.no} ${votes.no ? 'absents' : 'absent'} · rien n’est envoyé` : 'Essayez : rien n’est envoyé'}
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
        <div className={`s-wwd-device ${active % 2 ? 'is-turned' : ''}`} ref={deviceRef} aria-hidden="true">
          {STEPS.map((s, i) => (
            <div key={s.k} className={`s-wwd-screen-wrap ${active === i ? 'is-active' : prev === i ? 'is-leaving' : ''} ${i < active ? 'is-past' : ''}`}>
              <span className="s-wwd-page">
                <StepScene k={s.k} votes={votes} near={near} />
              </span>
            </div>
          ))}
          <span className="s-wwd-glare" />
          <span key={`reflet-${active}`} className="s-wwd-shine" />
          <span className="s-welcome-island" />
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
          <span>paiement unique, dès {formatAr(60000).replace(/\s/g, '\u00a0')}</span>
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

      {children}

      <div className="s-wwd-cta">
        <p className="s-wwd-cta-title">
          Prêt à créer <em>la vôtre</em>&nbsp;?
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
