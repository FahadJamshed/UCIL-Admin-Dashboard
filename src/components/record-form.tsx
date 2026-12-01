'use client';
import { useEffect, useState } from 'react';
import { Row } from './portal-provider';
import { Btn, Field, Modal, Toggle } from './ui';
import { ImageField, ImageShape } from './image-field';

export type FieldSpec = {
  key: string; label: string; type?: 'text' | 'number' | 'select' | 'textarea' | 'toggle' | 'date' | 'image'; shape?: ImageShape;
  options?: string[] | { value: string; label: string }[]; required?: boolean; full?: boolean; hint?: string; placeholder?: string; dir?: 'rtl';
};

/** Generic add/edit modal for simple records. Validation covers required fields and non-negative numbers. */
export function RecordForm({ title, sub, fields, initial, onSave, onClose, saveLabel = 'Save', validate }: {
  title: string; sub?: string; fields: FieldSpec[]; initial: Row; onSave: (r: Row) => void; onClose: () => void; saveLabel?: string;
  validate?: (r: Row) => string | null;
}) {
  const [f, setF] = useState<Row>(initial);
  const [err, setErr] = useState('');
  const [imageBusy, setImageBusy] = useState(false);

  const initKey = `${title}:${String(initial?.id ?? 'new')}`;
  useEffect(() => {
    setF(initial);
    setErr('');
  }, [initKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k: string, v: unknown) => { setF(x => ({ ...x, [k]: v })); setErr(''); };
  const save = () => {
    if (imageBusy) return;
    const missing = fields.find(x => x.required && (f[x.key] === undefined || String(f[x.key]).trim() === ''));
    if (missing) return setErr(`${missing.label} is required.`);
    const negative = fields.find(x => x.type === 'number' && Number(f[x.key]) < 0);
    if (negative) return setErr(`${negative.label} cannot be negative.`);
    const out = { ...f };
    fields.filter(x => x.type === 'number').forEach(x => { out[x.key] = Number(out[x.key] || 0); });
    fields.filter(x => x.type !== 'number' && typeof out[x.key] === 'string').forEach(x => { out[x.key] = out[x.key].trim(); });
    const custom = validate?.(out);
    if (custom) return setErr(custom);
    onSave(out);
    onClose();
  };
  return (
    <Modal title={title} sub={sub} onClose={onClose} footer={<><Btn variant="secondary" onClick={onClose}>Cancel</Btn><Btn disabled={imageBusy} onClick={save}>{imageBusy ? 'Processing image…' : saveLabel}</Btn></>}>
      <div className="form-grid">
        {fields.map(x => {
          const v = f[x.key] ?? '';
          let input;
          if (x.type === 'select') input = (
            <select className="input" value={v} onChange={e => set(x.key, e.target.value)}>
              <option value="">Select…</option>
              {x.options!.map(o => typeof o === 'string' ? <option key={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          );
          else if (x.type === 'textarea') input = <textarea className="input" dir={x.dir} rows={4} value={v} placeholder={x.placeholder} onChange={e => set(x.key, e.target.value)} />;
          else if (x.type === 'image') return <div key={x.key} className="field full"><span>{x.label}</span><ImageField value={f[x.key]} shape={x.shape} hint={x.hint} onChange={v => set(x.key, v)} onBusyChange={setImageBusy} /></div>;
          else if (x.type === 'toggle') input = <Toggle on={!!f[x.key]} onChange={b => set(x.key, b)} label={x.label} />;
          else input = <input className="input" dir={x.dir} type={x.type || 'text'} min={x.type === 'number' ? 0 : undefined} value={v} placeholder={x.placeholder} onChange={e => set(x.key, e.target.value)} />;
          return <Field key={x.key} label={x.label} full={x.full || x.type === 'textarea'} hint={x.hint}>{input}</Field>;
        })}
      </div>
      {err && <p className="error-msg">{err}</p>}
    </Modal>
  );
}
