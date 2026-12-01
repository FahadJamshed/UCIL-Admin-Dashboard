'use client';
import { useEffect, useRef, useState } from 'react';
import { ImageOff, ImagePlus, RefreshCw, Trash2 } from 'lucide-react';

const TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
const EXT_RE = /\.(jpe?g|png|webp|gif|avif)$/i;
const MAX_INPUT_MB = 5;
const MAX_OUTPUT_KB = 260;

export type ImageShape = 'square' | 'wide';

function isSupportedImage(file: File): boolean {
  const mime = (file.type || '').toLowerCase();
  if (TYPES.includes(mime)) return true;
  if (!mime && EXT_RE.test(file.name)) return true;
  return mime.startsWith('image/') && EXT_RE.test(file.name);
}

/**
 * Resizes an image in the browser and returns a compressed data URL.
 * Demo storage lives in localStorage, so images are shrunk before saving.
 * With a backend, upload the file to storage and keep only its URL.
 */
async function prepareImage(file: File, maxSide: number): Promise<string> {
  const src = await new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = rej;
    r.readAsDataURL(file);
  });
  const img = await new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });

  const natW = img.naturalWidth || img.width || maxSide;
  const natH = img.naturalHeight || img.height || maxSide;
  const sideCandidates = [maxSide, Math.round(maxSide * 0.72), Math.round(maxSide * 0.5), Math.round(maxSide * 0.35)];

  let out = '';
  for (const targetSide of sideCandidates) {
    const scale = Math.min(1, targetSide / Math.max(natW, natH));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(natW * scale));
    canvas.height = Math.max(1, Math.round(natH * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');

    if (file.type !== 'image/png' && file.type !== 'image/webp') {
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const probe = canvas.toDataURL('image/webp', 0.82);
    const mime = probe.startsWith('data:image/webp') ? 'image/webp' : 'image/jpeg';
    out = mime === 'image/webp' ? probe : canvas.toDataURL('image/jpeg', 0.82);

    for (let q = 0.7; out.length * 0.75 > MAX_OUTPUT_KB * 1024 && q >= 0.4; q -= 0.15) {
      out = canvas.toDataURL(mime, q);
    }
    if (out.length * 0.75 <= MAX_OUTPUT_KB * 1024) break;
  }
  return out;
}

export function ImageField({
  value,
  onChange,
  shape = 'square',
  hint,
  onBusyChange,
}: {
  value?: string;
  onChange: (v: string) => void;
  shape?: ImageShape;
  hint?: string;
  onBusyChange?: (busy: boolean) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    setBroken(false);
  }, [value]);

  const updateBusy = (next: boolean) => {
    setBusy(next);
    onBusyChange?.(next);
  };

  const pick = async (file?: File) => {
    if (!file) return;
    setErr('');
    if (!isSupportedImage(file)) {
      if (input.current) input.current.value = '';
      return setErr('Use a JPG, PNG, WebP, or GIF image.');
    }
    if (file.size > MAX_INPUT_MB * 1024 * 1024) {
      if (input.current) input.current.value = '';
      return setErr(`Image must be ${MAX_INPUT_MB} MB or smaller.`);
    }
    updateBusy(true);
    try {
      const url = await prepareImage(file, shape === 'wide' ? 1200 : 800);
      if (url.length * 0.75 > MAX_OUTPUT_KB * 1024) {
        setErr('This image is too detailed to store. Try a smaller one.');
      } else {
        setBroken(false);
        onChange(url);
      }
    } catch {
      setErr('This image could not be read. Try another file.');
    } finally {
      updateBusy(false);
      if (input.current) input.current.value = '';
    }
  };

  return (
    <div className="image-field">
      <input ref={input} type="file" accept=".jpg,.jpeg,.png,.webp,.gif,.avif,image/jpeg,image/png,image/webp,image/gif,image/avif" hidden onChange={e => pick(e.target.files?.[0])} />
      {value ? (
        <div className={`image-preview ${shape}`}>
          {broken ? (
            <div className={`image-drop ${shape} broken`} role="img" aria-label="Image failed to load">
              <ImageOff size={20} />
              <b>Image unavailable</b>
              <small>Click Change image to upload a replacement</small>
            </div>
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={value} alt="Selected preview" onError={() => setBroken(true)} />
          )}
          <div className="image-actions">
            <button type="button" className="btn secondary small" disabled={busy} onClick={() => input.current?.click()}><RefreshCw size={13} />{busy ? 'Processing…' : 'Change image'}</button>
            <button type="button" className="btn ghost small danger-text" disabled={busy} onClick={() => { onChange(''); setErr(''); setBroken(false); }}><Trash2 size={13} />Remove</button>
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

/** Thumbnail for tables and headers; falls back to an icon when no image is set or if loading fails. */
export function Thumb({
  src,
  icon: Icon,
  wide,
  size = 'sm',
  alt = '',
}: {
  src?: string;
  icon: React.ElementType;
  wide?: boolean;
  size?: 'sm' | 'lg';
  alt?: string;
}) {
  const [broken, setBroken] = useState(false);
  useEffect(() => { setBroken(false); }, [src]);
  const showImg = Boolean(src) && !broken;
  return (
    <span className={`thumb${wide ? ' wide' : ''}${size === 'lg' ? ' lg' : ''}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {showImg ? <img src={src} alt={alt} onError={() => setBroken(true)} /> : <Icon size={size === 'lg' ? 20 : 16} />}
    </span>
  );
}
