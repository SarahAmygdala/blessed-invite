'use client';
import type { InvitationForm } from '@/lib/invitation-form';
import type { InviteLang } from '@/lib/types';
import './lang-fields.css';

const LANGS: InviteLang[] = ['fr', 'mg', 'en'];
export const LANG_NAME: Record<InviteLang, string> = { fr: 'Français', mg: 'Malagasy', en: 'English' };
/** Nom de la langue dans une phrase en français : « version malgache », « en anglais » */
export const LANG_FR: Record<InviteLang, string> = { fr: 'français', mg: 'malgache', en: 'anglais' };

/** Nombre de textes traduits / à traduire pour une langue (affiché dans la barre « Version ») */
export function translationProgress(f: InvitationForm, lang: InviteLang, admin: boolean) {
  const t = f.tr[lang];
  const pairs: [string, string | undefined][] = [
    [f.intro, t.intro],
    [f.quoteText, t.quote],
    [f.quoteText ? f.quoteAuthor : '', t.quoteAuthor],
    [f.dressCode, t.dressCode],
    [f.giftsText, t.gifts],
    [f.giftsText ? f.giftsDetails : '', t.giftsDetails],
    ...f.program.flatMap((p, i): [string, string | undefined][] => [
      [p.title, t.program[i]?.title],
      [p.place, t.program[i]?.place],
      ...(admin ? ([[p.description, t.program[i]?.description]] as [string, string | undefined][]) : []),
    ]),
    ...f.story.flatMap((s, i): [string, string | undefined][] => [
      [s.title, t.story[i]?.title],
      [s.text, t.story[i]?.text],
    ]),
    ...f.family.map((m, i): [string, string | undefined] => [m.names ? m.role : '', t.family[i]?.role]),
    ...(admin ? ([[f.headline, t.headline], [f.closing, t.closing]] as [string, string | undefined][]) : []),
  ];
  const todo = pairs.filter(([orig]) => orig.trim());
  return { done: todo.filter(([, tr]) => tr?.trim()).length, total: todo.length };
}

/**
 * Section « Langues » : deux questions simples (quelles langues proposer, dans quelle langue sont vos textes),
 * puis un bouton par langue pour écrire sa version. La traduction se fait ensuite directement dans les champs
 * habituels, grâce à la barre « Version » en haut de la page.
 */
export default function LanguageFields({
  f,
  admin,
  current,
  onChange,
  onWrite,
}: {
  f: InvitationForm;
  admin: boolean;
  /** Version affichée en ce moment dans l'éditeur */
  current: InviteLang;
  onChange: (patch: Partial<InvitationForm>) => void;
  /** Passe l'éditeur sur cette version (et remonte en haut) */
  onWrite: (l: InviteLang) => void;
}) {
  const toggle = (l: InviteLang) => {
    if (l === f.langMain) return;
    onChange({ langOffered: f.langOffered.includes(l) ? f.langOffered.filter((x) => x !== l) : LANGS.filter((x) => x === l || f.langOffered.includes(x)) });
  };
  const others = LANGS.filter((l) => l !== f.langMain && f.langOffered.includes(l));

  return (
    <div className="lf">
      <div className="lf-q">
        <p className="lf-q-title">1. Dans quelles langues vos invités pourront-ils lire l’invitation ?</p>
        <div className="lf-chips">
          {LANGS.map((l) => {
            const on = f.langOffered.includes(l) || l === f.langMain;
            return (
              <button key={l} type="button" className={`lf-chip ${on ? 'is-on' : ''} ${l === f.langMain ? 'is-main' : ''}`} aria-pressed={on} onClick={() => toggle(l)} disabled={l === f.langMain}>
                <span className="lf-chip-box" aria-hidden="true">
                  {on ? '✓' : ''}
                </span>
                {LANG_NAME[l]}
              </button>
            );
          })}
        </div>
        <p className="cs-hint lf-note">
          {others.length
            ? 'Un petit bouton FR · MG · EN apparaîtra en haut de l’invitation pour changer de langue. Les titres, boutons et dates sont traduits automatiquement.'
            : 'Une seule langue : pas de bouton de langue sur l’invitation.'}
        </p>
      </div>

      {others.length > 0 && (
        <div className="lf-q">
          <p className="lf-q-title">2. Écrivez vos textes dans chaque langue</p>
          <ul className="lf-list">
            {[f.langMain, ...others].map((l) => {
              const p = l === f.langMain ? null : translationProgress(f, l, admin);
              const done = p && p.total > 0 && p.done === p.total;
              return (
                <li key={l} className={current === l ? 'is-current' : ''}>
                  <div>
                    <strong>{LANG_NAME[l]}</strong>
                    <small>{p ? (p.total === 0 ? 'Rien à traduire pour l’instant' : done ? 'Tout est traduit' : `${p.done} texte${p.done > 1 ? 's' : ''} sur ${p.total} traduit${p.done > 1 ? 's' : ''}`) : 'Langue principale : vos textes d’origine'}</small>
                  </div>
                  {current === l ? (
                    <span className="lf-here">En cours</span>
                  ) : (
                    <button type="button" className="cs-btn cs-btn-outline cs-btn-sm" onClick={() => onWrite(l)}>
                      {p ? (p.done ? 'Continuer' : 'Écrire en ' + LANG_FR[l]) : 'Revenir à mes textes'}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="cs-hint lf-note">Un texte non traduit s’affiche dans la langue principale : rien ne reste jamais vide.</p>
        </div>
      )}

      <details className="lf-more">
        <summary>Mes textes d’origine ne sont pas en {LANG_FR[f.langMain]}</summary>
        <div className="lf-seg" role="radiogroup" aria-label="Langue principale">
          {LANGS.map((l) => (
            <button
              key={l}
              type="button"
              role="radio"
              aria-checked={f.langMain === l}
              className={f.langMain === l ? 'is-active' : ''}
              onClick={() => onChange({ langMain: l, langOffered: f.langOffered.includes(l) ? f.langOffered : [...f.langOffered, l] })}
            >
              {LANG_NAME[l]}
            </button>
          ))}
        </div>
      </details>
    </div>
  );
}
