/* eslint-disable @next/next/no-img-element */
import './step-scene.css';

/**
 * La petite scène animée de chaque étape de « Ce que nous faisons » :
 * ce qui se passe d'abord (cartes qui arrivent une à une), une flèche, puis le résultat dans un téléphone.
 * Elle remplit son cadre : en hauteur dans le grand téléphone fixe, en largeur au-dessus du texte sur petit écran.
 * Elle se joue quand un parent porte is-active (téléphone fixe) ou is-on (carte de l'étape).
 */
export type StepKey = 'compose' | 'send' | 'rsvp' | 'tables' | 'scan';
export type Votes = { yes: number; no: number };

/** Ordre d'arrivée d'un élément */
const at = (n: number) => ({ ['--n' as string]: n }) as React.CSSProperties;

function Arrow({ n }: { n: number }) {
  return (
    <svg className="sc-arrow" style={at(n)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path pathLength={1} d="M12 4v15M6 13l6 6 6-6" />
    </svg>
  );
}

function Result({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <span className="sc-phone" style={at(n)}>
      <span className="sc-screen">{children}</span>
    </span>
  );
}

const GUESTS = [
  { name: 'Andry & Fara', tag: 'Je viens', c: 'yes', d: 'M5 12.5l4.5 4.5L19 7.5' },
  { name: 'Hery', tag: 'Je ne viens pas', c: 'no', d: 'M6 6l12 12M18 6L6 18' },
  { name: 'Famille Rakoto', tag: 'A ouvert', c: 'wait', d: 'M5 12h.01M12 12h.01M19 12h.01' },
];
/** Les six places autour de la table ; quatre sont prises */
const SEATS = ['A', 'F', 'S', 'N', '', ''];

export default function StepScene({ k, alt, votes, near }: { k: StepKey; alt?: string; votes: Votes; near: boolean }) {
  // Les images partent dès que la section approche, pour être là quand la scène se joue
  const loading = near ? 'eager' : 'lazy';
  return (
    <span className="sc" {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })}>
      <span className={`sc-stage is-${k}`} aria-hidden="true">
        {k === 'compose' && (
          <>
            <span className="sc-in">
              <span className="sc-card" style={at(0)}>
                <b>Vos textes</b>
                <em className="sc-names">Mirana &amp; Fy · 14 août</em>
              </span>
              <span className="sc-card" style={at(2)}>
                <b>Vos photos</b>
                <span className="sc-photos">
                  <img src="/how/photo-1.webp" alt="" loading={loading} />
                  <img src="/how/photo-2.webp" alt="" loading={loading} />
                </span>
              </span>
              <span className="sc-card sc-music" style={at(4)}>
                <b>Votre musique</b>
                <span className="sc-bars">
                  {[0.4, 0.8, 0.5, 1, 0.6].map((h, i) => (
                    <i key={i} style={{ height: `${h * 100}%`, ...at(i) }} />
                  ))}
                </span>
              </span>
            </span>
            <Arrow n={6} />
            <Result n={8}>
              <img src="/how/invitation.webp" alt="" loading={loading} className="sc-full sc-develop" />
            </Result>
          </>
        )}

        {k === 'send' && (
          <>
            <span className="sc-in">
              <span className="sc-chat" style={at(0)}>
                <span className="sc-bubble is-out" style={at(1)}>
                  Bonjour ! Voici notre invitation
                </span>
                <span className="sc-bubble is-out is-link" style={at(3)}>
                  <img src="/how/photo-1.webp" alt="" loading={loading} />
                  <span>
                    <em className="sc-names">Mirana &amp; Fy</em>
                    <u>Votre lien</u>
                  </span>
                  <i className="sc-tap" />
                </span>
                <span className="sc-bubble" style={at(5)}>
                  Merci !
                </span>
              </span>
            </span>
            <Arrow n={7} />
            <Result n={9}>
              <img src="/how/invitation.webp" alt="" loading={loading} className="sc-full" />
              <img src="/how/enveloppe.webp" alt="" loading={loading} className="sc-full sc-envelope" />
            </Result>
          </>
        )}

        {k === 'rsvp' && (
          <>
            <span className="sc-in">
              {GUESTS.map((g, i) => (
                <span key={g.name} className="sc-card" style={at(i * 2)}>
                  <b>{g.name}</b>
                  <span className={`sc-tag is-${g.c}`} style={at(i * 2 + 2)}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={g.c === 'wait' ? 5 : 3} strokeLinecap="round" strokeLinejoin="round">
                      <path d={g.d} />
                    </svg>
                    {g.tag}
                  </span>
                </span>
              ))}
            </span>
            <Arrow n={7} />
            <Result n={8}>
              <span className="sc-list">
                <em className="sc-names">Réponses</em>
                {[
                  { c: 'yes', n: 2 + votes.yes, t: 'viennent' },
                  { c: 'no', n: 1 + votes.no, t: votes.no ? 'absents' : 'absent' },
                  { c: 'wait', n: 1, t: 'en attente' },
                ].map((r, i) => (
                  <span key={r.c} className={`sc-row is-${r.c}`} style={at(10 + i * 1.5)}>
                    {/* La clé relance le petit rebond quand on essaie les boutons « Je viens » */}
                    <strong key={r.n}>{r.n}</strong>
                    {r.t}
                  </span>
                ))}
              </span>
            </Result>
          </>
        )}

        {k === 'tables' && (
          <>
            <span className="sc-in">
              {['Andry & Fara', 'Soa', 'Nambinina'].map((g, i) => (
                <span key={g} className="sc-card sc-guest" style={at(i * 1.6)}>
                  <i>{g[0]}</i>
                  <b>{g}</b>
                </span>
              ))}
            </span>
            <Arrow n={5} />
            <Result n={6}>
              <span className="sc-list">
                <span className="sc-table">
                  <em className="sc-names">Table 3</em>
                  {SEATS.map((s, i) => (
                    <i key={i} className={s ? 'is-on' : ''} style={{ ...at(9 + i * 1.3), rotate: `${i * 60}deg` }}>
                      <span style={{ rotate: `${-i * 60}deg` }}>{s}</span>
                    </i>
                  ))}
                </span>
                <span className="sc-mine" style={at(15)}>
                  Votre table
                  <em className="sc-names">Table 3</em>
                  Amis
                </span>
              </span>
            </Result>
          </>
        )}

        {k === 'scan' && (
          <>
            <span className="sc-ticket" style={at(0)}>
              <small>Votre billet d’entrée</small>
              <span className="sc-qr">
                <img src="/how/qr.webp" alt="" loading={loading} />
                <i className="sc-beam" />
              </span>
              <span className="sc-who">
                <em className="sc-script">Andry &amp; Fara</em>
                <span>
                  Admet <b>2</b> personnes
                </span>
                <b className="sc-seat">Table 3</b>
              </span>
            </span>
            <span className="sc-ok" style={at(16)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path pathLength={1} d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
              Entrée validée
            </span>
          </>
        )}
      </span>
    </span>
  );
}
