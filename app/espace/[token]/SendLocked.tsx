import './send-locked.css';

export const LockIcon = ({ size = 16 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);

/** Message affiché à la place des boutons d'envoi tant que l'invitation n'est pas publiée. */
export default function SendLocked({ title = 'Envoi possible après la publication', text }: { title?: string; text: string }) {
  return (
    <div className="sl-note" role="note">
      <span className="sl-icon">
        <LockIcon size={18} />
      </span>
      <span className="sl-text">
        <strong>{title}</strong>
        <small>{text}</small>
      </span>
    </div>
  );
}
