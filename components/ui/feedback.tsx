'use client';
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './ui.css';

/* =====================================================================
   Kit d'interface partagé (admin + espace client + site)
   - toast()   : message de retour après une action (succès, erreur, info)
   - confirm() : fenêtre de confirmation, remplace window.confirm
   - <Modal>   : fenêtre modale, en « feuille » qui monte du bas sur téléphone
   - <Spinner> : petite roue de chargement pour les boutons
   ===================================================================== */

type ToastType = 'success' | 'error' | 'info';
interface Toast {
  id: number;
  type: ToastType;
  text: string;
}
interface ConfirmOptions {
  title: string;
  message?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}
interface FeedbackApi {
  toast: (text: string, type?: ToastType) => void;
  confirm: (opts: ConfirmOptions) => Promise<boolean>;
}

const FeedbackContext = createContext<FeedbackApi | null>(null);
/** Fenêtres ouvertes, de la plus ancienne à celle du dessus */
const openStack: string[] = [];
const lock = { scrollY: 0, saved: {} as Partial<CSSStyleDeclaration> };

export function useFeedback(): FeedbackApi {
  const ctx = useContext(FeedbackContext);
  // Repli sans fournisseur (ne devrait pas arriver) : comportements natifs
  return ctx ?? { toast: () => {}, confirm: async (o) => window.confirm(o.title) };
}

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [ask, setAsk] = useState<(ConfirmOptions & { resolve: (v: boolean) => void }) | null>(null);
  const seq = useRef(0);

  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const toast = useCallback(
    (text: string, type: ToastType = 'success') => {
      const id = ++seq.current;
      setToasts((t) => [...t.slice(-2), { id, type, text }]);
      setTimeout(() => dismiss(id), type === 'error' ? 5200 : 3200);
    },
    [dismiss],
  );
  const confirm = useCallback((opts: ConfirmOptions) => new Promise<boolean>((resolve) => setAsk({ ...opts, resolve })), []);

  const answer = (v: boolean) => {
    ask?.resolve(v);
    setAsk(null);
  };

  return (
    <FeedbackContext.Provider value={{ toast, confirm }}>
      {children}
      <div className="ui-toasts" aria-live="polite" aria-atomic="false">
        {toasts.map((t) => (
          <div key={t.id} className={`ui-toast is-${t.type}`} role={t.type === 'error' ? 'alert' : 'status'}>
            <span className="ui-toast-icon" aria-hidden="true">
              {t.type === 'success' ? '✓' : t.type === 'error' ? '!' : 'i'}
            </span>
            <span className="ui-toast-text">{t.text}</span>
            <button type="button" className="ui-toast-close" onClick={() => dismiss(t.id)} aria-label="Fermer le message">
              ×
            </button>
          </div>
        ))}
      </div>
      <Modal
        open={!!ask}
        onClose={() => answer(false)}
        title={ask?.title ?? ''}
        size="sm"
        footer={
          <>
            {/* Action destructive : le focus va sur « Annuler » pour éviter une suppression par Entrée */}
            <button type="button" className="ui-btn ui-btn-ghost" onClick={() => answer(false)} data-autofocus={ask?.danger ? true : undefined}>
              {ask?.cancelLabel ?? 'Annuler'}
            </button>
            <button type="button" className={`ui-btn ${ask?.danger ? 'ui-btn-danger' : 'ui-btn-primary'}`} onClick={() => answer(true)} data-autofocus={ask?.danger ? undefined : true}>
              {ask?.confirmLabel ?? 'Confirmer'}
            </button>
          </>
        }
      >
        {ask?.message && <div className="ui-confirm-text">{ask.message}</div>}
      </Modal>
    </FeedbackContext.Provider>
  );
}

/** Fenêtre modale accessible : Échap ferme, le fond ne défile plus, le focus revient où il était. */
export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  size = 'md',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}) {
  const [mounted, setMounted] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    // Bloque le défilement de la page derrière (iOS compris), une seule fois pour toutes les fenêtres empilées
    const body = document.body.style;
    if (!openStack.length) {
      lock.scrollY = window.scrollY;
      lock.saved = { position: body.position, top: body.top, width: body.width, overflow: body.overflow };
      Object.assign(body, { position: 'fixed', top: `-${lock.scrollY}px`, width: '100%', overflow: 'hidden' });
    }

    const t = setTimeout(() => {
      const el = panel.current?.querySelector<HTMLElement>('[data-autofocus]') ?? panel.current?.querySelector<HTMLElement>('input, select, textarea, button:not(.ui-modal-close)');
      el?.focus();
    }, 60);
    const me = titleId;
    openStack.push(me);
    const onKey = (e: KeyboardEvent) => {
      // Seule la fenêtre du dessus réagit (ex. confirmation ouverte depuis une autre fenêtre)
      if (openStack[openStack.length - 1] !== me) return;
      if (e.key === 'Escape') onCloseRef.current();
      // Garde le focus dans la fenêtre
      if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) (e.preventDefault(), last.focus());
        else if (!e.shiftKey && document.activeElement === last) (e.preventDefault(), first.focus());
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
      openStack.splice(openStack.indexOf(me), 1);
      if (!openStack.length) {
        Object.assign(body, lock.saved);
        window.scrollTo(0, lock.scrollY);
      }
      previous?.focus?.({ preventScroll: true });
    };
  }, [open, titleId]);

  if (!mounted || !open) return null;
  return createPortal(
    <div className="ui-modal-root">
      <div className="ui-backdrop" onClick={onClose} aria-hidden="true" />
      <div ref={panel} className={`ui-modal is-${size}`} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <span className="ui-grabber" aria-hidden="true" />
        <header className="ui-modal-head">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="ui-modal-close" onClick={onClose} aria-label="Fermer">
            ×
          </button>
        </header>
        {children && <div className="ui-modal-body">{children}</div>}
        {footer && <footer className="ui-modal-foot">{footer}</footer>}
      </div>
    </div>,
    document.body,
  );
}

export function Spinner({ label }: { label?: string }) {
  return <span className="ui-spinner" role={label ? 'status' : undefined} aria-label={label} aria-hidden={label ? undefined : true} />;
}

/** Contenu d'un bouton pendant une action : roue + texte. */
export function Busy({ busy, children, busyText }: { busy: boolean; children: React.ReactNode; busyText?: string }) {
  return busy ? (
    <>
      <Spinner />
      <span>{busyText ?? children}</span>
    </>
  ) : (
    <>{children}</>
  );
}
