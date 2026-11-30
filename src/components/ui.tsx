'use client';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, CheckCircle2, ChevronLeft, ChevronRight, Inbox, MoreHorizontal, Search, X } from 'lucide-react';
import { initials } from '@/lib/format';

/* ---------- Toasts ---------- */
const ToastCtx = createContext<(msg: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [msg, setMsg] = useState('');
  const show = useCallback((m: string) => { setMsg(m); window.setTimeout(() => setMsg(''), 2600); }, []);
  return (
    <ToastCtx.Provider value={show}>
      {children}
      {msg && <div className="toast" role="status"><CheckCircle2 size={17} />{msg}</div>}
    </ToastCtx.Provider>
  );
}

/* ---------- Basics ---------- */
export function Avatar({ name, size = 30 }: { name: string; size?: number }) {
  return <span className="avatar" style={{ width: size, height: size }}>{initials(name)}</span>;
}

const GOOD = /^(active|verified|genuine|credited|paid|approved|completed|rewarded|qualified|sent|published|delivered|resolved|yes|eligible|claimed|visible|live)$/i;
const WAIT = /^(pending|pending review|pending verification|pending first scan|on hold|processing|scheduled|draft|selected|notified|in progress|paused|open|investigating|requested|hidden|locked out|rate limited|not sent.*)$/i;
const BAD = /^(blocked|rejected|invalid|suspicious|duplicate|damaged|ineligible|failed|expired|fake|unrecognized|counterfeit|revoked|deleted)$/i;
export function Status({ children }: { children: string }) {
  const s = String(children || '—');
  const tone = GOOD.test(s) ? 'good' : WAIT.test(s) ? 'wait' : BAD.test(s) ? 'bad' : 'neutral';
  return <span className={`status ${tone}`}><i />{s}</span>;
}

type BtnProps = { children?: React.ReactNode; onClick?: () => void; variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; icon?: React.ElementType; small?: boolean; type?: 'button' | 'submit'; disabled?: boolean; title?: string };
export function Btn({ children, onClick, variant = 'primary', icon: Icon, small, type = 'button', disabled, title }: BtnProps) {
  return (
    <button type={type} title={title} disabled={disabled} onClick={onClick} className={`btn ${variant}${small ? ' small' : ''}`}>
      {Icon && <Icon size={small ? 14 : 15} />}{children}
    </button>
  );
}

export function Card({ children, className = '', title, action }: { children: React.ReactNode; className?: string; title?: string; action?: React.ReactNode }) {
  return (
    <section className={`card ${className}`}>
      {(title || action) && <div className="section-title"><h3>{title}</h3>{action}</div>}
      {children}
    </section>
  );
}

export function PageHead({ title, sub, actions }: { title: string; sub: string; actions?: React.ReactNode }) {
  return (
    <div className="page-head">
      <div>
        <div className="eyebrow">UCIL USTAAD <span>/</span> ADMIN</div>
        <h1>{title}</h1>
        <p>{sub}</p>
      </div>
      {actions && <div className="head-actions">{actions}</div>}
    </div>
  );
}

export function Metric({ label, value, icon: Icon, hint, href, tone = 'gold' }: { label: string; value: string; icon: React.ElementType; hint?: string; href?: string; tone?: 'gold' | 'green' | 'red' | 'blue' }) {
  const body = (
    <div className="metric card">
      <div className="metric-top"><span>{label}</span><span className={`metric-icon ${tone}`}><Icon size={16} /></span></div>
      <strong>{value}</strong>
      {hint && <small className="metric-hint">{hint}</small>}
    </div>
  );
  return href ? <Link href={href} className="unstyled">{body}</Link> : body;
}

export function Table({ headers, children, empty }: { headers: string[]; children: React.ReactNode; empty?: string | false }) {
  const hasRows = React.Children.toArray(children).length > 0;
  return (
    <div className="table-scroll">
      <table>
        <thead><tr>{headers.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
      {!hasRows && empty !== false && <Empty text={empty || 'No records match the current filters.'} />}
    </div>
  );
}

export function Empty({ text, action }: { text: string; action?: React.ReactNode }) {
  return <div className="empty"><span className="empty-icon"><Inbox size={20} /></span><p>{text}</p>{action && <div className="empty-action">{action}</div>}</div>;
}

export function PersonCell({ name, sub }: { name: string; sub?: string }) {
  return <div className="person-cell"><Avatar name={name} size={28} /><span><b>{name}</b>{sub && <small>{sub}</small>}</span></div>;
}

/** Electrician name + avatar linking to the profile page. */
export function PersonLink({ id, name, sub }: { id: string; name: string; sub?: string }) {
  return <Link href={`/electricians/${id}`} className="person-link" onClick={e => e.stopPropagation()}><PersonCell name={name} sub={sub} /></Link>;
}

/* ---------- Tabs (synced to ?tab=) ---------- */
export function useTab(tabs: string[]) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const current = tabs.find(t => slug(t) === params.get('tab')) || tabs[0];
  const setTab = (t: string) => router.replace(`${pathname}?tab=${slug(t)}`, { scroll: false });
  return [current, setTab] as const;
}
/** Lightweight record modal state synced to ?open=<id>, so global search and cross-page links can open a record directly. */
export function useOpen() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const open = params.get('open');
  const setOpen = (id: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (id) next.set('open', id); else next.delete('open');
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };
  return [open, setOpen] as const;
}
export function Tabs({ tabs, active, onChange, counts }: { tabs: string[]; active: string; onChange: (t: string) => void; counts?: Record<string, number> }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map(t => (
        <button key={t} role="tab" aria-selected={active === t} className={active === t ? 'active' : ''} onClick={() => onChange(t)}>
          {t}{counts?.[t] ? <span className="tab-count">{counts[t]}</span> : null}
        </button>
      ))}
    </div>
  );
}

/* ---------- Filters ---------- */
export function Toolbar({ children }: { children: React.ReactNode }) { return <div className="toolbar">{children}</div>; }
export function SearchBox({ value, onChange, placeholder = 'Search…' }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return <label className="table-search"><Search size={15} /><input value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} /></label>;
}
export function FilterSelect({ value, onChange, options, label }: { value: string; onChange: (v: string) => void; options: string[]; label: string }) {
  return (
    <select className="select" aria-label={label} value={value} onChange={e => onChange(e.target.value)}>
      <option value="">{label}</option>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}
export const unique = (rows: Record<string, unknown>[], key: string) => [...new Set(rows.map(r => String(r[key] ?? '')).filter(Boolean))].sort();
export const matches = (row: unknown, q: string) => !q || JSON.stringify(row).toLowerCase().includes(q.toLowerCase());

/* ---------- Pagination ---------- */
export function usePaged<T>(rows: T[], per = 8, deps: unknown[] = []) {
  const [page, setPage] = useState(1);
  // Reset to the first page whenever the filters that produced `rows` change.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => setPage(1), deps);
  const pages = Math.max(1, Math.ceil(rows.length / per));
  const p = Math.min(page, pages);
  const shown = useMemo(() => rows.slice((p - 1) * per, p * per), [rows, p, per]);
  const pager = rows.length > per ? (
    <div className="pagination">
      <span>Showing <b>{(p - 1) * per + 1}–{Math.min(p * per, rows.length)}</b> of <b>{rows.length}</b></span>
      <div>
        <button aria-label="Previous page" disabled={p === 1} onClick={() => setPage(p - 1)}><ChevronLeft size={14} /></button>
        <span>{p} / {pages}</span>
        <button aria-label="Next page" disabled={p === pages} onClick={() => setPage(p + 1)}><ChevronRight size={14} /></button>
      </div>
    </div>
  ) : rows.length ? <div className="pagination"><span><b>{rows.length}</b> record{rows.length === 1 ? '' : 's'}</span></div> : null;
  return { shown, pager };
}

/* ---------- Overlays ---------- */
function useEsc(onClose: () => void) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);
}
export function Modal({ title, sub, onClose, children, footer, wide }: { title: string; sub?: string; onClose: () => void; children: React.ReactNode; footer?: React.ReactNode; wide?: boolean }) {
  useEsc(onClose);
  return (
    <div className="overlay" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div className={`modal${wide ? ' wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head"><div><h2>{title}</h2>{sub && <p>{sub}</p>}</div><button className="icon-btn" aria-label="Close" onClick={onClose}><X size={18} /></button></div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}
/* ---------- Full-page record views ---------- */
export function LinkBtn({ href, children, variant = 'primary', icon: Icon, small }: { href: string; children: React.ReactNode; variant?: 'primary' | 'secondary' | 'ghost'; icon?: React.ElementType; small?: boolean }) {
  return <Link href={href} className={`btn ${variant}${small ? ' small' : ''}`}>{Icon && <Icon size={small ? 14 : 15} />}{children}</Link>;
}

export type MenuItem = { label: string; icon?: React.ElementType; onClick: () => void; danger?: boolean; hidden?: boolean };
/** Overflow "More actions" menu for secondary record actions. */
export function ActionMenu({ items }: { items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', h); document.addEventListener('keydown', k);
    return () => { document.removeEventListener('mousedown', h); document.removeEventListener('keydown', k); };
  }, [open]);
  const visible = items.filter(i => !i.hidden);
  if (!visible.length) return null;
  return (
    <div className="menu-wrap" ref={ref}>
      <button className="btn secondary icon-only" aria-label="More actions" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(o => !o)}><MoreHorizontal size={16} /></button>
      {open && (
        <div className="pop menu" role="menu">
          {visible.map(i => (
            <button key={i.label} role="menuitem" className={i.danger ? 'danger' : ''} onClick={() => { setOpen(false); i.onClick(); }}>
              {i.icon && <i.icon size={15} />}{i.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function DetailHeader({ back, backLabel, title, avatar, badges, actions }: { back: string; backLabel: string; title: string; avatar?: string; badges?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="detail-head">
      <Link href={back} className="back-link"><ArrowLeft size={15} />{backLabel}</Link>
      <div className="detail-title">
        {avatar && <Avatar name={avatar} size={52} />}
        <div className="detail-name"><h1>{title}</h1>{badges && <div className="detail-badges">{badges}</div>}</div>
        {actions && <div className="head-actions">{actions}</div>}
      </div>
    </div>
  );
}

/** Horizontal summary strip of key facts shown under a record header. */
export function Facts({ items }: { items: [string, React.ReactNode][] }) {
  return <dl className="facts">{items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v ?? '—'}</dd></div>)}</dl>;
}

export function RecordNotFound({ what, back, backLabel }: { what: string; back: string; backLabel: string }) {
  return (
    <div className="card record-missing">
      <Empty text={`This ${what} doesn’t exist or may have been removed.`} action={<LinkBtn href={back} variant="secondary" icon={ArrowLeft}>{backLabel}</LinkBtn>} />
    </div>
  );
}

/** Old `?open=<id>` links on list pages now forward to the record's dedicated page. */
export function useOpenRedirect(base: string) {
  const params = useSearchParams();
  const router = useRouter();
  const open = params.get('open');
  useEffect(() => { if (open) router.replace(`${base}/${open}`); }, [open, base, router]);
}

/** Confirmation dialog with an optional required note (used for reject / hold / block etc.). */
export function ConfirmDialog({ title, message, confirmLabel = 'Confirm', danger, noteLabel, noteRequired, extraField, onConfirm, onClose }: {
  title: string; message: string; confirmLabel?: string; danger?: boolean; noteLabel?: string; noteRequired?: boolean;
  extraField?: { label: string; placeholder?: string; required?: boolean };
  onConfirm: (note: string, extra: string) => void; onClose: () => void;
}) {
  const [note, setNote] = useState('');
  const [extra, setExtra] = useState('');
  const [err, setErr] = useState('');
  const submit = () => {
    if (noteRequired && !note.trim()) return setErr(`${noteLabel || 'A note'} is required.`);
    if (extraField?.required && !extra.trim()) return setErr(`${extraField.label} is required.`);
    onConfirm(note.trim(), extra.trim());
    onClose();
  };
  return (
    <Modal title={title} onClose={onClose} footer={<><Btn variant="secondary" onClick={onClose}>Cancel</Btn><Btn variant={danger ? 'danger' : 'primary'} onClick={submit}>{confirmLabel}</Btn></>}>
      <p className="modal-copy">{message}</p>
      {extraField && <Field label={extraField.label}><input className="input" value={extra} placeholder={extraField.placeholder} onChange={e => { setExtra(e.target.value); setErr(''); }} /></Field>}
      {noteLabel && <Field label={noteLabel + (noteRequired ? '' : ' (optional)')}><textarea className="input" rows={3} value={note} onChange={e => { setNote(e.target.value); setErr(''); }} /></Field>}
      {err && <p className="error-msg">{err}</p>}
    </Modal>
  );
}

/* ---------- Forms ---------- */
export function Field({ label, children, full, hint }: { label: string; children: React.ReactNode; full?: boolean; hint?: string }) {
  return <label className={`field${full ? ' full' : ''}`}><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
}
export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label?: string }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} className={`switch${on ? ' on' : ''}`} onClick={() => onChange(!on)}><i /></button>;
}
export function ToggleRow({ title, desc, on, onChange }: { title: string; desc?: string; on: boolean; onChange: (v: boolean) => void }) {
  return <div className="toggle-row"><span><b>{title}</b>{desc && <small>{desc}</small>}</span><Toggle on={on} onChange={onChange} label={title} /></div>;
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function useForm<T extends Record<string, any>>(init: T) {
  const [form, setForm] = useState<T>(init);
  const set = (k: keyof T, v: unknown) => setForm(f => ({ ...f, [k]: v }));
  return [form, set, setForm] as const;
}

/* ---------- Detail views ---------- */
export function DetailGrid({ items }: { items: [string, React.ReactNode][] }) {
  return <dl className="detail-grid">{items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v ?? '—'}</dd></div>)}</dl>;
}
export function Timeline({ items }: { items: { title: string; date: string; note?: string }[] }) {
  return <div className="timeline">{items.map((t, i) => <div key={i}><i /><b>{t.title}</b><span>{t.date}</span>{t.note && <small>{t.note}</small>}</div>)}</div>;
}
export function Section({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return <div className="detail-section"><div className="section-title"><h3>{title}</h3>{action}</div>{children}</div>;
}
export function RowLink({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return <button className="row-link" onClick={onClick}>{children}</button>;
}
