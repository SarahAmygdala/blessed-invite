'use client';

/** Bouton d'enregistrement en PDF (via l'impression du navigateur) */
export default function ReceiptPrint() {
  return (
    <div className="rc-actions">
      <button type="button" onClick={() => window.print()}>
        Télécharger en PDF
      </button>
    </div>
  );
}
