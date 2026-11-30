'use client';
import { useRef, useState } from 'react';
import { ImagePlus, RefreshCw, Trash2 } from 'lucide-react';

const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_INPUT_MB = 5;
const MAX_OUTPUT_KB = 450;

export type ImageShape = 'square' | 'wide';

/**
 * Resizes an image in the browser and returns a data URL.
 * Demo storage lives in localStorage, so images are shrunk before saving.
 * With a backend, upload the file to storage and keep only its URL.
 */
async function prepareImage(file: File, maxSide: number): Promise<string> {
  const src = await new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(file); });
  const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale); canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext('2d')!;
  if (file.type !== 'image/png') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  let out = canvas.toDataURL('image/webp', 0.82);
  if (!out.startsWith('data:image/webp')) out = canvas.toDataURL('image/jpeg', 0.82); // browsers without WebP encoding
  for (let q = 0.7; out.length * 0.75 > MAX_OUTPUT_KB * 1024 && q >= 0.4; q -= 0.15) out = canvas.toDataURL(out.startsWith('data:image/webp') ? 'image/webp' : 'image/jpeg', q);
  return out;
}

export function ImageField({ value, onChange, shape = 'square', hint }: { value?: string; onChange: (v: string) => void; shape?: ImageShape; hint?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);

  const pick = async (file?: File) => {
    if (!file) return;
    setErr('');
    if (!TYPES.includes(file.type)) return setErr('Use a JPG, PNG or WebP image.');
    if (file.size > MAX_INPUT_MB * 1024 * 1024) return setErr(`Image must be ${MAX_INPUT_MB} MB or smaller.`);
    setBusy(true);
    try {
      const url = await prepareImage(file, shape === 'wide' ? 1200 : 800);
      if (url.length * 0.75 > MAX_OUTPUT_KB * 1024) setErr('This image is too detailed to store. Try a smaller one.');
      else onChange(url);
    } catch { setErr('This image could not be read. Try another file.'); }
    setBusy(false);
    if (input.current) input.current.value = '';
  };

  return (
    <div className="image-field">
      <input ref={input} type="file" accept={TYPES.join(',')} hidden onChange={e => pick(e.target.files?.[0])} />
      {value ? (
        <div className={`image-preview ${shape}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Selected" />
          <div className="image-actions">
            <button type="button" className="btn secondary small" disabled={busy} onClick={() => input.current?.click()}><RefreshCw size={13} />{busy ? 'Processing…' : 'Change image'}</button>
            <button type="button" className="btn ghost small danger-text" disabled={busy} onClick={() => { onChange(''); setErr(''); }}><Trash2 size={13} />Remove</button>
          </div>
        </div>
      ) : (
        <button type="button" className={`image-drop ${shape}${drag ? ' drag' : ''}`} disabled={busy}
          onClick={() => input.current?.click()}
          onDragOver={e => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
          onDrop={e => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files?.[0]); }}>
          <ImagePlus size={22} />
          <b>{busy ? 'Processing…' : 'Upload image'}</b>
          <small>Click or drag a file here · JPG, PNG or WebP · up to {MAX_INPUT_MB} MB</small>
        </button>
      )}
      {hint && <small className="image-hint">{hint}</small>}
      {err && <p className="error-msg">{err}</p>}
    </div>
  );
}

/** Small square thumbnail for tables; falls back to an icon when no image is set. */
export function Thumb({ src, icon: Icon, wide }: { src?: string; icon: React.ElementType; wide?: boolean }) {
  return (
    <span className={`thumb${wide ? ' wide' : ''}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src ? <img src={src} alt="" /> : <Icon size={16} />}
    </span>
  );
}
