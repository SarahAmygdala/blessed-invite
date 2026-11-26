import { PROGRAM_ICONS } from '@/lib/program-icons';

/** Dessine une icône du programme (voir lib/program-icons.ts). Rien si l'icône est inconnue. */
export default function ProgramIcon({ name, size = 22, strokeWidth = 1.6 }: { name?: string; size?: number; strokeWidth?: number }) {
  const icon = name ? PROGRAM_ICONS[name] : undefined;
  if (!icon) return null;
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icon.shapes.map((s, i) => {
        if (s.startsWith('c:')) {
          const [cx, cy, r] = s.slice(2).split(',').map(Number);
          return <circle key={i} cx={cx} cy={cy} r={r} />;
        }
        return <path key={i} d={s} />;
      })}
    </svg>
  );
}
