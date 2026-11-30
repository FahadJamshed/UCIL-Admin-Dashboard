'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, Download, Eye, Pause, Pencil, Play, Plus, ShieldAlert, ShieldCheck, ShieldX, X } from 'lucide-react';
import { Row, usePortal } from '@/components/portal-provider';
import {
  Btn, Card, ConfirmDialog, DetailGrid, Field, FilterSelect, Modal, PageHead, SearchBox, Section,
  Status, Table, Tabs, Timeline, Toolbar, matches, unique, useForm, useOpen, usePaged, useTab, useToast,
} from '@/components/ui';
import { downloadCsv, fromInputDate, num, nowStamp, rs, toInputDate, today } from '@/lib/format';

const TABS = ['Coil Authenticity', 'Reward Scans', 'QR & Scratch Batches', 'Flagged / Review'];
export const FLAG_STATUSES = ['Suspicious', 'Damaged', 'Ineligible', 'Duplicate'];

export default function CoilVerification() {
  const d = usePortal();
  const [tab, setTab] = useTab(TABS);
  const [open, setOpen] = useOpen();
  const reviewCount = d.rewardScans.filter(s => s.review === 'Pending review').length;
  const openReports = d.coilChecks.filter(c => c.reported && c.reportStatus !== 'Resolved').length;
  const coil = open ? d.coilChecks.find(c => c.id === open) : undefined;
  const scan = open ? d.rewardScans.find(s => s.id === open) : undefined;

  return (
    <>
      <PageHead title="Coil Verification & QR" sub="Coil authenticity checks are kept separate from reward QR and scratch-code redemption." />
      <Tabs tabs={TABS} active={tab} onChange={setTab} counts={{ 'Coil Authenticity': openReports, 'Flagged / Review': reviewCount }} />
      {tab === 'Coil Authenticity' && <CoilAuthenticity onOpen={setOpen} />}
      {tab === 'Reward Scans' && <RewardScans onOpen={setOpen} />}
      {tab === 'QR & Scratch Batches' && <Batches />}
      {tab === 'Flagged / Review' && <FlaggedReview onOpen={setOpen} />}
      {coil && <CoilModal c={coil} onClose={() => setOpen(null)} />}
      {scan && <ScanModal s={scan} onClose={() => setOpen(null)} />}
    </>
  );
}

/* ---------- Coil authenticity ---------- */
function CoilAuthenticity({ onOpen }: { onOpen: (id: string) => void }) {
  const d = usePortal();
  const [q, setQ] = useState(''), [result, setResult] = useState(''), [reportsOnly, setReportsOnly] = useState(false);
  const rows = useMemo(() => d.coilChecks.filter(c => matches(c, q) && (!result || c.result === result) && (!reportsOnly || c.reported)), [d.coilChecks, q, result, reportsOnly]);
  const { shown, pager } = usePaged(rows, 8, [q, result, reportsOnly]);
  const count = (r: string) => d.coilChecks.filter(c => c.result === r).length;
  return (
    <>
      <div className="stat-strip">
        <div><ShieldCheck size={16} className="good" /><b>{count('Genuine')}</b><span>Genuine</span></div>
        <div><ShieldAlert size={16} className="wait" /><b>{count('Suspicious')}</b><span>Suspicious</span></div>
        <div><ShieldX size={16} className="bad" /><b>{count('Invalid')}</b><span>Invalid</span></div>
        <div><b>{d.coilChecks.filter(c => c.reported).length}</b><span>Fake coil reports</span></div>
      </div>
      <Card>
        <Toolbar>
          <SearchBox value={q} onChange={setQ} placeholder="Search serial, city, electrician ID…" />
          <FilterSelect label="All results" value={result} onChange={setResult} options={['Genuine', 'Suspicious', 'Invalid']} />
          <label className="check"><input type="checkbox" checked={reportsOnly} onChange={e => setReportsOnly(e.target.checked)} /> Fake coil reports only</label>
        </Toolbar>
        <Table headers={['Serial', 'Product', 'Checked by', 'City', 'Date', 'Result', 'Report']}>
          {shown.map(c => (
            <tr key={c.id} className="clickable" onClick={() => onOpen(c.id)}>
              <td className="mono">{c.serial}</td>
              <td>{d.product(c.productId)?.name || <span className="muted">Not recognised</span>}</td>
              <td>{d.person(c.electricianId)?.name || c.electricianId}</td><td>{c.city}</td><td>{c.date}</td>
              <td><Status>{c.result}</Status></td><td>{c.reported ? <Status>{c.reportStatus || 'Open'}</Status> : <span className="muted">—</span>}</td>
            </tr>
          ))}
        </Table>
        {pager}
      </Card>
    </>
  );
}

function CoilModal({ c, onClose }: { c: Row; onClose: () => void }) {
  const d = usePortal(), toast = useToast();
  const [action, setAction] = useState<string | null>(null);
  const e = d.person(c.electricianId);
  const sameSerial = d.coilChecks.filter(x => x.serial === c.serial && x.id !== c.id);
  return (
    <Modal wide title={`Coil check · ${c.serial}`} sub={`${c.result}${c.reported ? ` · fake coil report ${String(c.reportStatus || 'Open').toLowerCase()}` : ''}`} onClose={onClose}
      footer={c.reported && c.reportStatus !== 'Resolved' ? <>
        <Btn variant="secondary" onClick={onClose}>Close</Btn>
        {c.reportStatus !== 'Investigating' && <Btn variant="secondary" onClick={() => setAction('Investigating')}>Mark investigating</Btn>}
        <Btn onClick={() => setAction('Resolved')}>Resolve report</Btn>
      </> : <Btn variant="secondary" onClick={onClose}>Close</Btn>}>
      <DetailGrid items={[['Check ID', c.id], ['Product', d.product(c.productId)?.name || 'Serial not recognised'], ['Checked by', e ? <Link key="p" className="row-link" href={`/electricians/${e.id}`}>{e.name}</Link> : c.electricianId], ['City', c.city], ['Date', c.date], ['Result', <Status key="r">{c.result}</Status>]]} />
      {c.reported && <Section title="Fake coil report"><p className="body-copy">{c.note || 'No details provided.'}</p>{c.resolution && <p className="body-copy muted">Resolution: {c.resolution}</p>}</Section>}
      {!c.reported && c.note && <Section title="System note"><p className="body-copy">{c.note}</p></Section>}
      <Section title="Other checks of this serial">
        {sameSerial.length ? <Table headers={['Date', 'City', 'Result']} empty={false}>{sameSerial.map(x => <tr key={x.id}><td>{x.date}</td><td>{x.city}</td><td><Status>{x.result}</Status></td></tr>)}</Table> : <p className="body-copy muted">This serial has only been checked once.</p>}
      </Section>
      {action && <ConfirmDialog title={action === 'Resolved' ? 'Resolve fake coil report' : 'Mark as investigating'} message="This updates the report status shown to the reporting electrician." confirmLabel="Save"
        noteLabel={action === 'Resolved' ? 'Resolution' : 'Note'} noteRequired={action === 'Resolved'}
        onConfirm={note => { d.update('coilChecks', c.id, { reportStatus: action, resolution: note || c.resolution }); d.log(`Fake coil report ${c.id} → ${action}`, 'flag'); toast(`Report ${action.toLowerCase()}`); }}
        onClose={() => setAction(null)} />}
    </Modal>
  );
}

/* ---------- Reward scans ---------- */
function RewardScans({ onOpen }: { onOpen: (id: string) => void }) {
  const d = usePortal();
  const [q, setQ] = useState(''), [method, setMethod] = useState(''), [status, setStatus] = useState(''), [city, setCity] = useState('');
  const rows = useMemo(() => d.rewardScans.filter(s => matches(s, q) && (!method || s.method === method) && (!status || s.status === status) && (!city || s.city === city)), [d.rewardScans, q, method, status, city]);
  const { shown, pager } = usePaged(rows, 10, [q, method, status, city]);
  const exportCsv = () => downloadCsv('reward-scans.csv', ['ID', 'Code', 'Method', 'Electrician', 'Product', 'City', 'Date', 'Cash', 'XP', 'Status'], rows.map(s => [s.id, s.code, s.method, s.electricianId, d.product(s.productId)?.sku || '', s.city, s.date, s.cash, s.xp, s.status]));
  return (
    <Card>
      <Toolbar>
        <SearchBox value={q} onChange={setQ} placeholder="Search code, electrician ID…" />
        <FilterSelect label="QR & scratch" value={method} onChange={setMethod} options={['QR', 'Scratch code']} />
        <FilterSelect label="All statuses" value={status} onChange={setStatus} options={['Credited', 'Duplicate', 'Invalid', 'Damaged', 'Suspicious', 'Ineligible']} />
        <FilterSelect label="All cities" value={city} onChange={setCity} options={unique(d.rewardScans, 'city')} />
        <span className="toolbar-spacer" />
        <Btn variant="secondary" icon={Download} onClick={exportCsv}>Export</Btn>
      </Toolbar>
      <Table headers={['Code', 'Method', 'Electrician', 'Product', 'Date', 'Reward', 'Status']}>
        {shown.map(s => (
          <tr key={s.id} className="clickable" onClick={() => onOpen(s.id)}>
            <td className="mono">{s.code}</td><td>{s.method}</td>
            <td>{d.person(s.electricianId)?.name || s.electricianId}<small className="subcell">{s.city}</small></td>
            <td>{d.product(s.productId)?.name || '—'}</td><td>{s.date}</td>
            <td>{s.status === 'Credited' ? <>{rs(s.cash)}<small className="subcell">+{s.xp} XP</small></> : '—'}</td>
            <td><Status>{s.status}</Status>{s.review && <small className="subcell">{s.review}</small>}</td>
          </tr>
        ))}
      </Table>
      {pager}
    </Card>
  );
}

/** A flagged scan can be approved only when its product carries a reward. */
export const payable = (s: Row, p?: Row) => Number(s.cash) > 0 || (!!p?.rewardEligible && Number(p?.cash) > 0);

/** Credits a reviewed scan to the electrician's wallet and XP. */
export function useReview() {
  const d = usePortal(), toast = useToast();
  return {
    approve: (s: Row, note: string) => {
      const p = d.product(s.productId);
      const cash = s.cash || p?.cash || 0, xp = s.xp || p?.xp || 0;
      d.update('rewardScans', s.id, { status: 'Credited', review: 'Approved', cash, xp, reviewNote: note, reviewedAt: nowStamp() });
      if (cash) d.postLedger({ electricianId: s.electricianId, type: 'Scan reward', amount: cash, reference: s.id, note: 'Approved after manual review' });
      if (xp) d.postXp({ electricianId: s.electricianId, activity: 'Reward QR / scratch scan', xp, reference: s.id });
      d.notify(s.electricianId, 'Redemption', 'Reward credited', `${cash ? rs(cash) : 'Your reward'}${xp ? ` and ${xp} XP` : ''} added for code ${s.code} after review.`);
      d.log(`Approved flagged scan ${s.code}`, 'scan');
      toast(cash ? `Approved — ${rs(cash)} credited` : 'Scan approved');
    },
    reject: (s: Row, note: string) => {
      d.update('rewardScans', s.id, { review: 'Rejected', reviewNote: note, reviewedAt: nowStamp() });
      d.notify(s.electricianId, 'Redemption', 'Scan not approved', `Code ${s.code} was reviewed and no reward was credited. ${note}`);
      d.log(`Rejected flagged scan ${s.code}`, 'flag');
      toast('Scan rejected');
    },
  };
}

export function ScanModal({ s, onClose }: { s: Row; onClose: () => void }) {
  const d = usePortal();
  const [action, setAction] = useState<'approve' | 'reject' | null>(null);
  const review = useReview();
  const e = d.person(s.electricianId), p = d.product(s.productId), b = d.qrBatches.find(x => x.id === s.batchId);
  const history = [{ title: `Scanned via ${s.method}`, date: s.date, note: s.reason }, ...(s.reviewedAt ? [{ title: `Review: ${s.review}`, date: s.reviewedAt, note: s.reviewNote }] : [])];
  return (
    <Modal wide title={`Reward scan · ${s.code}`} sub={`${s.status}${s.review ? ' · ' + s.review : ''}`} onClose={onClose}
      footer={s.review === 'Pending review' ? <><Btn variant="secondary" onClick={onClose}>Close</Btn><Btn variant="secondary" icon={X} onClick={() => setAction('reject')}>Reject</Btn><Btn icon={Check} disabled={!payable(s, p)} title={payable(s, p) ? '' : 'Product is not reward eligible'} onClick={() => setAction('approve')}>Approve & credit</Btn></> : <Btn variant="secondary" onClick={onClose}>Close</Btn>}>
      <DetailGrid items={[
        ['Scan ID', s.id], ['Method', s.method],
        ['Electrician', e ? <Link key="e" className="row-link" href={`/electricians/${e.id}`}>{e.name}</Link> : s.electricianId], ['City', s.city],
        ['Product', p ? `${p.name} (${p.sku})` : '—'], ['Batch', b ? <Link key="b" className="row-link" href={`/coil-verification/batches/${b.id}`}>{b.name}</Link> : '—'],
        ['Cash reward', s.cash ? rs(s.cash) : '—'], ['XP', s.xp || '—'],
      ]} />
      {s.reason && <Section title="Flag reason"><p className="body-copy">{s.reason}</p></Section>}
      <Section title="History"><Timeline items={history} /></Section>
      {action && <ConfirmDialog title={action === 'approve' ? 'Approve and credit reward?' : 'Reject this scan?'}
        message={action === 'approve' ? `${rs(s.cash || p?.cash || 0)} and ${s.xp || p?.xp || 0} XP will be credited to ${e?.name}.` : 'No reward will be credited. The electrician sees the scan as rejected.'}
        confirmLabel={action === 'approve' ? 'Approve' : 'Reject'} danger={action === 'reject'} noteLabel="Review note" noteRequired={action === 'reject'}
        onConfirm={note => review[action](s, note)} onClose={() => setAction(null)} />}
    </Modal>
  );
}

/* ---------- Flagged / review ---------- */
function FlaggedReview({ onOpen }: { onOpen: (id: string) => void }) {
  const d = usePortal();
  const review = useReview();
  const [kind, setKind] = useState('Pending review');
  const [action, setAction] = useState<{ s: Row; type: 'approve' | 'reject' } | null>(null);
  const flagged = d.rewardScans.filter(s => FLAG_STATUSES.includes(s.status) || s.review);
  const filters = ['Pending review', ...FLAG_STATUSES, 'Reviewed'];
  const rows = flagged.filter(s => kind === 'Pending review' ? s.review === 'Pending review' : kind === 'Reviewed' ? ['Approved', 'Rejected'].includes(s.review) : s.status === kind);
  const countFor = (k: string) => (k === 'Pending review' ? flagged.filter(s => s.review === 'Pending review').length : k === 'Reviewed' ? flagged.filter(s => ['Approved', 'Rejected'].includes(s.review)).length : flagged.filter(s => s.status === k).length);
  return (
    <Card>
      <div className="chips">{filters.map(f => <button key={f} className={kind === f ? 'active' : ''} onClick={() => setKind(f)}>{f} <span>{countFor(f)}</span></button>)}</div>
      <Table headers={['Code', 'Electrician', 'Product', 'Flag', 'Reason', 'Date', '']} empty="Nothing in this queue.">
        {rows.map(s => (
          <tr key={s.id}>
            <td><button className="row-link mono" onClick={() => onOpen(s.id)}>{s.code}</button></td>
            <td>{d.person(s.electricianId)?.name || s.electricianId}</td>
            <td>{d.product(s.productId)?.name || '—'}</td>
            <td><Status>{s.status}</Status></td><td className="wrap">{s.reason || '—'}</td><td>{s.date}</td>
            <td>{s.review === 'Pending review'
              ? <div className="row-actions"><Btn small icon={Check} disabled={!payable(s, d.product(s.productId))} title={payable(s, d.product(s.productId)) ? '' : 'Product is not reward eligible — reject instead'} onClick={() => setAction({ s, type: 'approve' })}>Approve</Btn><Btn small variant="secondary" onClick={() => setAction({ s, type: 'reject' })}>Reject</Btn></div>
              : s.review ? <Status>{s.review}</Status> : <span className="muted">Auto-rejected</span>}</td>
          </tr>
        ))}
      </Table>
      {action && <ConfirmDialog title={action.type === 'approve' ? 'Approve and credit reward?' : 'Reject this scan?'}
        message={action.type === 'approve' ? 'The product reward and XP will be credited to the electrician.' : 'No reward will be credited.'}
        confirmLabel={action.type === 'approve' ? 'Approve' : 'Reject'} danger={action.type === 'reject'} noteLabel="Review note" noteRequired={action.type === 'reject'}
        onConfirm={note => review[action.type](action.s, note)} onClose={() => setAction(null)} />}
    </Card>
  );
}

/* ---------- Batches (primary home for QR / scratch batch creation) ---------- */
function Batches() {
  const d = usePortal(), toast = useToast(), router = useRouter();
  const [editing, setEditing] = useState<Row | 'new' | null>(null);
  const [q, setQ] = useState(''), [status, setStatus] = useState('');
  const rows = d.qrBatches.filter(b => matches({ ...b, sku: d.product(b.productId)?.sku }, q) && (!status || b.status === status));
  const totals = { codes: d.qrBatches.reduce((n, b) => n + b.quantity, 0), redeemed: d.qrBatches.reduce((n, b) => n + b.redeemed, 0) };
  const toggle = (b: Row) => { const s = b.status === 'Active' ? 'Paused' : 'Active'; d.update('qrBatches', b.id, { status: s }); d.log(`Batch ${b.id} ${s.toLowerCase()}`); toast(`Batch ${s === 'Active' ? 'activated' : 'paused'}`); };
  const download = (b: Row) => toast(downloadCodes(b, d.product(b.productId)));
  return (
    <>
      <div className="stat-strip">
        <div><b>{d.qrBatches.length}</b><span>Batches</span></div>
        <div><b>{num(totals.codes)}</b><span>Codes generated</span></div>
        <div><b>{num(totals.redeemed)}</b><span>Redeemed</span></div>
        <div><b>{num(totals.codes - totals.redeemed)}</b><span>Unredeemed inventory</span></div>
      </div>
      <Card>
        <Toolbar>
          <SearchBox value={q} onChange={setQ} placeholder="Search batch, SKU…" />
          <FilterSelect label="All statuses" value={status} onChange={setStatus} options={['Active', 'Paused', 'Draft', 'Expired']} />
          <span className="toolbar-spacer" />
          <Btn icon={Plus} onClick={() => setEditing('new')}>Create batch</Btn>
        </Toolbar>
        <Table headers={['Batch', 'Product / SKU', 'Type', 'Inventory', 'Reward', 'Expiry', 'Status', '']}>
          {rows.map(b => {
            const p = d.product(b.productId), pct = b.quantity ? Math.round((b.redeemed / b.quantity) * 100) : 0;
            return (
              <tr key={b.id} className="clickable" onClick={() => router.push(`/coil-verification/batches/${b.id}`)}>
                <td><b>{b.name}</b><small className="subcell mono">{b.id} · created {b.created}</small></td>
                <td>{p?.name || '—'}<small className="subcell mono">{p?.sku}</small></td>
                <td>{b.type}</td>
                <td className="inv"><span>{num(b.redeemed)} / {num(b.quantity)}</span><div className="progress"><i style={{ width: `${pct}%` }} /></div></td>
                <td>{rs(b.cash)}<small className="subcell">+{b.xp} XP</small></td>
                <td>{b.expiry}</td><td><Status>{b.status}</Status></td>
                <td><div className="row-actions" onClick={e => e.stopPropagation()}>
                  <Link href={`/coil-verification/batches/${b.id}`} title="View batch" aria-label="View batch"><Eye size={15} /></Link>
                  <button title="Edit" aria-label="Edit batch" onClick={() => setEditing(b)}><Pencil size={15} /></button>
                  {['Active', 'Paused', 'Draft'].includes(b.status) && <button title={b.status === 'Active' ? 'Pause' : 'Activate'} aria-label="Toggle batch" onClick={() => toggle(b)}>{b.status === 'Active' ? <Pause size={15} /> : <Play size={15} />}</button>}
                  <button title="Download codes" aria-label="Download codes" onClick={() => download(b)}><Download size={15} /></button>
                </div></td>
              </tr>
            );
          })}
        </Table>
      </Card>
      {editing && <BatchForm b={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
    </>
  );
}

/** Sample code export for a batch (demo: first 500 codes). Returns a toast message. */
export function downloadCodes(b: Row, p?: Row) {
  const n = Math.min(b.quantity, 500);
  downloadCsv(`${b.id}-codes.csv`, ['Batch', 'SKU', 'Code', 'Type'], Array.from({ length: n }, (_, i) => [b.id, p?.sku || '', `${b.type === 'Scratch' ? 'SC' : 'QR'}-${b.id.slice(3)}-${String(i + 1).padStart(6, '0')}`, b.type]));
  return `Exported ${n} sample codes`;
}

export function BatchForm({ b, onClose }: { b?: Row; onClose: () => void }) {
  const d = usePortal(), toast = useToast();
  const eligible = d.products.filter(p => p.rewardEligible && p.status === 'Active');
  const [f, set, setF] = useForm<Row>(b ? { ...b, expiry: toInputDate(b.expiry) } : { name: '', productId: '', type: 'QR + Scratch', quantity: 1000, cash: 0, xp: 0, expiry: '', status: 'Draft' });
  const [err, setErr] = useState('');
  const pickProduct = (id: string) => { const p = d.product(id); setF(x => ({ ...x, productId: id, cash: p?.cash ?? x.cash, xp: p?.xp ?? x.xp })); };
  const save = () => {
    if (!f.name.trim() || !f.productId || !f.expiry) return setErr('Batch name, product and expiry date are required.');
    if (Number(f.quantity) <= 0) return setErr('Quantity must be greater than zero.');
    if (b && Number(f.quantity) < b.redeemed) return setErr(`Quantity cannot be lower than codes already redeemed (${b.redeemed}).`);
    const rec = { ...f, quantity: Number(f.quantity), cash: Number(f.cash), xp: Number(f.xp), expiry: fromInputDate(f.expiry) };
    if (b) { d.update('qrBatches', b.id, rec); toast('Batch updated'); }
    else { d.add('qrBatches', { ...rec, id: `QB-${2616 + d.qrBatches.length}`, redeemed: 0, created: today() }); toast('Batch created'); }
    d.log(`${b ? 'Updated' : 'Created'} QR batch ${f.name}`);
    onClose();
  };
  return (
    <Modal title={b ? 'Edit batch' : 'Create QR / scratch batch'} sub="Each code in the batch credits the reward below when redeemed." onClose={onClose}
      footer={<><Btn variant="secondary" onClick={onClose}>Cancel</Btn><Btn onClick={save}>{b ? 'Save batch' : 'Create batch'}</Btn></>}>
      <div className="form-grid">
        <Field label="Batch name" full><input className="input" value={f.name} placeholder="e.g. Dec 2026 — 2.5mm Lahore plant" onChange={e => set('name', e.target.value)} /></Field>
        <Field label="Product / SKU"><select className="input" value={f.productId} disabled={!!b?.redeemed} onChange={e => pickProduct(e.target.value)}><option value="">Select product</option>{eligible.map(p => <option key={p.id} value={p.id}>{p.name} — {p.sku}</option>)}</select></Field>
        <Field label="Code type"><select className="input" value={f.type} onChange={e => set('type', e.target.value)}><option>QR + Scratch</option><option>QR</option><option>Scratch</option></select></Field>
        <Field label="Quantity"><input className="input" type="number" min={1} value={f.quantity} onChange={e => set('quantity', e.target.value)} /></Field>
        <Field label="Expiry date"><input className="input" type="date" value={f.expiry} onChange={e => set('expiry', e.target.value)} /></Field>
        <Field label="Cash reward per code (Rs.)" hint="Defaults from the product"><input className="input" type="number" min={0} value={f.cash} onChange={e => set('cash', e.target.value)} /></Field>
        <Field label="XP per code"><input className="input" type="number" min={0} value={f.xp} onChange={e => set('xp', e.target.value)} /></Field>
        <Field label="Status"><select className="input" value={f.status} onChange={e => set('status', e.target.value)}><option>Draft</option><option>Active</option><option>Paused</option><option>Expired</option></select></Field>
      </div>
      {err && <p className="error-msg">{err}</p>}
    </Modal>
  );
}
