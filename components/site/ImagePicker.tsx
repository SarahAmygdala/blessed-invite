'use client';
import { useEffect, useRef, useState } from 'react';
import { compressImage } from '@/lib/image-client';

interface Props {
  max: number;
  files: File[];
  onChange: (files: File[]) => void;
  label: string;
  /** Forme des aperçus */
  shape?: 'square' | 'arch';
}

/** Choix de photos avec aperçu, suppression et compression automatique. */
export default function ImagePicker({ max, files, onChange, label, shape = 'square' }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [previews, setPreviews] = useState<string[]>([]);

  useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [files]);

  async function add(list: FileList | null) {
    if (!list?.length) return;
    setError('');
    setBusy(true);
    try {
      const room = max - files.length;
      const picked = Array.from(list).slice(0, room);
      if (list.length > room) setError(`${max} photos maximum : seules les ${room} premières sont ajoutées.`);
      const compressed = await Promise.all(picked.map((f) => compressImage(f)));
      onChange([...files, ...compressed]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Image illisible.');
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  }

  return (
    <div className="s-picker">
      <div className={`s-picker-grid s-picker-${shape}`}>
        {previews.map((src, i) => (
          <div key={src} className="s-picker-item">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`Photo ${i + 1}`} />
            <button type="button" onClick={() => onChange(files.filter((_, j) => j !== i))} aria-label={`Retirer la photo ${i + 1}`}>
              ×
            </button>
          </div>
        ))}
        {files.length < max && (
          <button type="button" className="s-picker-add" onClick={() => input.current?.click()} disabled={busy}>
            <span>{busy ? '…' : '+'}</span>
            <small>{busy ? 'Préparation' : label}</small>
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple={max > 1} hidden onChange={(e) => add(e.target.files)} />
      <small className="s-picker-hint">
        {files.length} / {max} · JPG ou PNG, réduites automatiquement avant l’envoi
      </small>
      {error && <small className="s-picker-error">{error}</small>}
    </div>
  );
}
