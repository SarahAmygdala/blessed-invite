import './coming-soon.css';

/**
 * Page affichée à un invité qui ouvre le lien d'une invitation pas encore publiée.
 * Ne montre que les prénoms : le contenu (date, lieu, programme…) peut encore changer.
 */
export default function ComingSoon({ hosts }: { hosts: string[] }) {
  const names = hosts.filter(Boolean);
  const mono = names.map((h) => h.trim().charAt(0).toUpperCase()).join('&');
  return (
    <main className="soon">
      <div className="soon-card">
        <span className="soon-seal" aria-hidden="true">
          {mono || '✦'}
        </span>
        <p className="soon-kicker">Une invitation se prépare</p>
        {names.length > 0 && <h1>{names.join(' & ')}</h1>}
        <p className="soon-text">Cette invitation n’est pas encore ouverte. Elle sera disponible très bientôt : gardez ce lien et revenez un peu plus tard.</p>
        <p className="soon-foot">Blessed Invite</p>
      </div>
    </main>
  );
}
