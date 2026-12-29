'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

type Result =
  | { result: 'ok' | 'already' | 'wrong_event' | 'not_yes'; guest: { name: string; seats: number; table?: string; event: string; at?: string } }
  | { result: 'invalid' };

const READER_ID = 'qr-reader';

/**
 * Scanner du jour J : fonctionne dans le navigateur de n'importe quel téléphone.
 * La caméra exige HTTPS (ou localhost) : en production sur Vercel, c'est automatique.
 */
export default function Scanner({
  events,
  initialEventId,
  endpoint = '/api/admin/checkin',
  title = 'Contrôle des entrées',
}: {
  events: { id: string; title: string }[];
  initialEventId: string;
  /** Adresse de vérification : admin (tous les événements) ou espace client (un seul) */
  endpoint?: string;
  title?: string;
}) {
  const [eventId, setEventId] = useState(initialEventId);
  const [result, setResult] = useState<Result | null>(null);
  const [cameraError, setCameraError] = useState('');
  const [manual, setManual] = useState('');
  const [count, setCount] = useState(0);
  const busy = useRef(false);
  const eventRef = useRef(eventId);
  eventRef.current = eventId;

  const check = useCallback(async (payload: string) => {
    if (busy.current) return;
    busy.current = true;
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payload, eventId: eventRef.current }),
      });
      const data: Result = await res.json();
      setResult(data);
      if (data.result === 'ok') setCount((c) => c + 1);
      navigator.vibrate?.(data.result === 'ok' ? 120 : [80, 60, 80]);
    } catch {
      setResult({ result: 'invalid' });
    } finally {
      // Petite pause pour éviter de scanner deux fois le même billet d'affilée
      setTimeout(() => {
        busy.current = false;
      }, 2500);
    }
  }, [endpoint]);

  useEffect(() => {
    let scanner: import('html5-qrcode').Html5Qrcode | null = null;
    let cancelled = false;
    (async () => {
      const { Html5Qrcode } = await import('html5-qrcode');
      if (cancelled) return;
      scanner = new Html5Qrcode(READER_ID);
      try {
        await scanner.start({ facingMode: 'environment' }, { fps: 10, qrbox: { width: 240, height: 240 } }, (text) => check(text), () => {});
      } catch (e) {
        setCameraError('Caméra indisponible. Autorisez la caméra, ou tapez le code du billet ci-dessous.');
        console.warn(e);
      }
    })();
    return () => {
      cancelled = true;
      if (scanner?.isScanning) scanner.stop().catch(() => {});
    };
  }, [check]);

  return (
    <main className="scanner">
      <div className="page-head" style={{ margin: '1rem 0' }}>
        <h1>{title}</h1>
      </div>

      {events.length > 1 && (
        <select className="select" value={eventId} onChange={(e) => setEventId(e.target.value)} style={{ marginBottom: '0.8rem' }}>
          {events.map((e) => (
            <option key={e.id} value={e.id}>
              {e.title}
            </option>
          ))}
        </select>
      )}

      <div id={READER_ID} className="scanner-video" />
      {cameraError && <p className="error">{cameraError}</p>}

      <div className="scan-counter">
        <span>{events.find((e) => e.id === eventId)?.title}</span>
        <span>{count} entrée(s) validée(s) sur ce téléphone</span>
      </div>

      {result && <ResultCard r={result} />}

      <form
        style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}
        onSubmit={(e) => {
          e.preventDefault();
          if (manual.trim()) check(manual.trim());
          setManual('');
        }}
      >
        <input className="input" placeholder="Code du billet (ex. ANDRY2027)" value={manual} onChange={(e) => setManual(e.target.value)} />
        <button className="btn btn-gold">Vérifier</button>
      </form>
    </main>
  );
}

function ResultCard({ r }: { r: Result }) {
  if (r.result === 'invalid') {
    return (
      <div className="scan-result scan-bad">
        <h2>Billet non valide</h2>
        <p>QR code inconnu ou falsifié.</p>
      </div>
    );
  }
  const g = r.guest;
  const details = (
    <>
      <p style={{ fontSize: '1.2rem', fontWeight: 600 }}>{g.name}</p>
      <p>
        {g.seats} personne{g.seats > 1 ? 's' : ''}
        {g.table ? ` · ${g.table}` : ''}
      </p>
    </>
  );
  if (r.result === 'ok')
    return (
      <div className="scan-result scan-ok">
        <h2>Bienvenue !</h2>
        {details}
      </div>
    );
  if (r.result === 'already')
    return (
      <div className="scan-result scan-warn">
        <h2>Déjà entré{g.at ? ` à ${g.at}` : ''}</h2>
        {details}
      </div>
    );
  if (r.result === 'wrong_event')
    return (
      <div className="scan-result scan-bad">
        <h2>Autre événement</h2>
        {g.event ? <p>Ce billet est pour : {g.event}</p> : <p>Ce billet n’est pas valable pour cet événement.</p>}
        {g.name && details}
      </div>
    );
  return (
    <div className="scan-result scan-warn">
      <h2>Présence non confirmée</h2>
      {details}
    </div>
  );
}
