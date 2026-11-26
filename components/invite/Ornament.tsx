/** Petit ornement doré entre les sections. Utilise currentColor : chaque thème choisit sa couleur. */
export default function Ornament({ className = '' }: { className?: string }) {
  return (
    <svg className={`ornament ${className}`} viewBox="0 0 240 24" aria-hidden="true">
      <path d="M0 12 H92" stroke="currentColor" strokeWidth="0.8" fill="none" />
      <path d="M148 12 H240" stroke="currentColor" strokeWidth="0.8" fill="none" />
      <path
        d="M120 3 C126 9 126 15 120 21 C114 15 114 9 120 3 Z M102 12 C108 7 114 8 118 12 C114 16 108 17 102 12 Z M138 12 C132 7 126 8 122 12 C126 16 132 17 138 12 Z"
        fill="currentColor"
        opacity="0.9"
      />
      <circle cx="96" cy="12" r="1.6" fill="currentColor" />
      <circle cx="144" cy="12" r="1.6" fill="currentColor" />
    </svg>
  );
}
