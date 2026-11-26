/** Squelette affiché pendant le chargement d'une page de l'admin. */
export default function AdminLoading() {
  return (
    <main className="wrap" aria-busy="true" aria-label="Chargement">
      <div className="sk sk-title" />
      <div className="sk sk-line" style={{ width: '40%' }} />
      <div className="sk-grid">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="sk sk-card" />
        ))}
      </div>
      <div className="sk sk-block" />
    </main>
  );
}
