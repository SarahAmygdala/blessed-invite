import Reveal from './Reveal';
import type { FamilyMember } from '@/lib/types';

/** Membres de la famille : parents, témoins, parrain, marraine… */
export default function Family({ members }: { members: FamilyMember[] }) {
  return (
    <div className={`family family-${Math.min(members.length, 4)}`}>
      {members.map((m, i) => (
        <Reveal key={m.role + i} delay={i * 100} className="family-item">
          <p className="family-role">{m.role}</p>
          <p className="family-names">{m.names}</p>
        </Reveal>
      ))}
    </div>
  );
}
