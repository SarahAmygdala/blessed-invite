'use client';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { EventContent } from '@/lib/types';
import { LANG_NAME, LANG_SHORT, dateFormatter, inviteDict, isLang, localizeContent, type Lang } from '@/lib/i18n/invite';
import './invite-lang.css';

interface Ctx {
  lang: Lang;
  setLang: (l: Lang) => void;
  offered: Lang[];
}

const LangContext = createContext<Ctx>({ lang: 'fr', setLang: () => {}, offered: ['fr'] });
const STORAGE_KEY = 'bi-invite-lang';

/**
 * Langue de l'invitation, choisie par l'invité avec le sélecteur FR · MG · EN.
 * Premier rendu dans la langue principale (identique au serveur), puis la langue retenue
 * (?lang=mg dans le lien, sinon le dernier choix de l'invité sur ce téléphone).
 */
export function InviteLangProvider({ main, offered, offset = false, children }: { main: Lang; offered: Lang[]; offset?: boolean; children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(main);

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('lang');
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {}
    const wanted = [fromUrl, saved].find((l) => isLang(l) && offered.includes(l));
    if (isLang(wanted)) setLangState(wanted);
  }, [offered]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo<Ctx>(
    () => ({
      lang,
      offered,
      setLang: (l) => {
        setLangState(l);
        try {
          localStorage.setItem(STORAGE_KEY, l);
        } catch {}
      },
    }),
    [lang, offered],
  );

  return (
    <LangContext.Provider value={value}>
      {offered.length > 1 && <LangSwitch offset={offset} />}
      {children}
    </LangContext.Provider>
  );
}

/** Sélecteur discret en haut à droite, visible aussi sur l'enveloppe */
function LangSwitch({ offset }: { offset: boolean }) {
  const { lang, setLang, offered } = useContext(LangContext);
  const t = inviteDict(lang);
  return (
    <div className={`bi-lang ${offset ? 'is-offset' : ''}`} role="group" aria-label={t.language}>
      {offered.map((l) => (
        <button key={l} type="button" className={l === lang ? 'is-active' : ''} aria-pressed={l === lang} title={LANG_NAME[l]} lang={l} onClick={() => setLang(l)}>
          {LANG_SHORT[l]}
        </button>
      ))}
    </div>
  );
}

/** Textes fixes et dates dans la langue choisie (français hors invitation) */
export function useInviteText() {
  const { lang } = useContext(LangContext);
  return useMemo(() => ({ lang, t: inviteDict(lang), d: dateFormatter(lang) }), [lang]);
}

/** Pour les modèles : textes fixes, dates et contenu du client traduits */
export function useInvite(content: EventContent) {
  const base = useInviteText();
  const c = useMemo(() => localizeContent(content, base.lang), [content, base.lang]);
  return { ...base, c };
}
