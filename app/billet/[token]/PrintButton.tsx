'use client';

export default function PrintButton() {
  return (
    <button className="ticket-btn" onClick={() => window.print()}>
      Enregistrer en PDF
    </button>
  );
}
