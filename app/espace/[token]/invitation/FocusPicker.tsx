'use client';
import { useEffect, useRef, useState } from 'react';
import { Modal } from '@/components/ui/feedback';
import FocusImg from '@/components/invite/FocusImg';
import './focus-picker.css';

/** "48% 22%" → [48, 22] (centre par défaut) */
export function parseFocus(v?: string): [number, number] {
  const m = v ? /^(\d{1,3})% (\d{1,3})%$/.exec(v) : null;
  return m ? [Math.min(100, +m[1]), Math.min(100, +m[2])] : [50, 30];
}

/**
 * Cadrage d'une photo : le client touche (ou fait glisser) le point à garder visible, en général la tête.
 * Trois aperçus montrent comment la photo sera recadrée dans l'invitation (portrait, carré, paysage).
 */
export default function FocusPicker({
  src,
  value,
  onSave,
  onClose,
}: {
  src: string | null;
  value?: string;
  onSave: (focus: string) => void;
  onClose: () => void;
}) {
  const [pt, setPt] = useState<[number, number]>(parseFocus(value));
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  useEffect(() => setPt(parseFocus(value)), [src, value]);

  function place(e: React.PointerEvent) {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    const x = Math.round(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)));
    const y = Math.round(Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100)));
    setPt([x, y]);
  }
  const pos = `${pt[0]}% ${pt[1]}%`;

  return (
    <Modal
      open={!!src}
      onClose={onClose}
      title="Cadrer la photo"
      size="md"
      footer={
        <>
          <button type="button" className="cs-btn cs-btn-ghost" onClick={onClose}>
            Annuler
          </button>
          <button
            type="button"
            className="cs-btn cs-btn-dark"
            onClick={() => {
              onSave(pos);
              onClose();
            }}
          >
            Valider le cadrage
          </button>
        </>
      }
    >
      {src && (
        <div className="fp-wrap">
          <p className="fp-help">
            Touchez <strong>la tête de la personne</strong> (ou le centre du couple). Ce point restera toujours visible, même quand la photo est recadrée dans l’invitation.
          </p>
          <div
            ref={box}
            className="fp-stage"
            onPointerDown={(e) => {
              dragging.current = true;
              (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
              place(e);
            }}
            onPointerMove={(e) => dragging.current && place(e)}
            onPointerUp={() => (dragging.current = false)}
            onPointerCancel={() => (dragging.current = false)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="Photo à cadrer" draggable={false} />
            <span className="fp-dot" style={{ left: `${pt[0]}%`, top: `${pt[1]}%` }} aria-hidden="true" />
          </div>
          <p className="fp-label">Aperçu dans l’invitation</p>
          <div className="fp-previews">
            {[
              ['Portrait', 'is-portrait'],
              ['Carré', 'is-square'],
              ['Paysage', 'is-landscape'],
            ].map(([label, cls]) => (
              <figure key={cls} className={`fp-preview ${cls}`}>
                {/* Même calcul que dans l'invitation : le point choisi est centré */}
                <FocusImg src={src} focus={pos} />
                <figcaption>{label}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      )}
    </Modal>
  );
}
