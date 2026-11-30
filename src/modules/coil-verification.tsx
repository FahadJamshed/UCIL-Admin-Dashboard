'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, Download, Eye, Pause, Pencil, Play, Plus, ShieldAlert, ShieldCheck, ShieldX, X } from 'lucide-react';
import { Row, usePortal } from '@/components/portal-provider';
import { RecordForm } from '@/components/record-form';
import {
  Btn, Card, ConfirmDialog, DetailGrid, Field, FilterSelect, Modal, PageHead, SearchBox, Section,
  Status, Table, Tabs, Timeline, Toolbar, matches, unique, useForm, useOpen, usePaged, useTab, useToast,
} from '@/components/ui';
import { downloadCsv, fromInputDate, num, nowStamp, rs, toInputDate, today } from '@/lib/format';

const TABS = ['Coil Authenticity', 'Serial Registry', 'Reward Scans', 'QR & Scratch Batches', 'Flagged / Review'];
// Scan outcomes from the app (besides Credited and Invalid).
export const FLAG_STATUSES = ['Pending review', 'Suspicious', 'Damaged', 'Ineligible', 'Duplicate', 'Rate limited'];
export const SCAN_STATUSES = ['Credited', 'Pending review', 'Duplicate', 'Invalid', 'Damaged', 'Ineligible', 'Suspicious', 'Rate limited'];
export const BATCH_STATUSES = ['Draft', 'Active', 'Paused', 'Expired', 'Damaged', 'Ineligible', 'Suspicious'];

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
      <PageHead title="Coil Verification & QR" sub="Asal ki Pehchan Krn (genuine or fake check) is kept separate from reward QR and scratch-code scanning, exactly as in the app." />
      <Tabs tabs={TABS} active={tab} onChange={setTab} counts={{ 'Coil Authenticity': openReports, 'Flagged / Review': reviewCount }} />
      {tab === 'Coil Authenticity' && <CoilAuthenticity onOpen={setOpen} />}
      {tab === 'Serial Registry' && <SerialRegistry />}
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
        <div><ShieldX size={16} className="bad" /><b>{count('Unrecognized')}</b><span>Unrecognized / suspected fake</span></div>
        <div><ShieldAlert size={16} className="wait" /><b>{d.coilChecks.filter(c => c.reported && c.reportStatus !== 'Resolved').length}</b><span>Open fake coil reports</span></div>
        <div><b>{d.coilSerials.filter(x => x.status === 'Genuine').length}</b><span>Serials in registry</span></div>
      </div>
      <Card>
        <Toolbar>
          <SearchBox value={q} onChange={setQ} placeholder="Search serial, city, electrician ID…" />
          <FilterSelect label="All results" value={result} onChange={setResult} options={['Genuine', 'Unrecognized']} />
          <label className="check"><input type="checkbox" checked={reportsOnly} onChange={e => setReportsOnly(e.target.checked)} /> Suspected fake reports only</label>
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
  const reg = d.coilSerials.find(x => x.serial === c.serial);
  const markSerial = (status: 'Genuine' | 'Counterfeit') => {
    if (reg) d.update('coilSerials', reg.id, { status });
    else d.add('coilSerials', { id: d.nextId('CS'), serial: c.serial, productId: c.productId || '', batch: '', manufactured: '', status });
    d.log(`Serial ${c.serial} marked ${status.toLowerCase()}`, 'flag'); toast(`Serial marked ${status.toLowerCase()}`);
  };
  return (
    <Modal wide title={`Coil check · ${c.serial}`} sub={`${c.result}${c.reported ? ` · fake coil report ${String(c.reportStatus || 'Open').toLowerCase()}` : ''}`} onClose={onClose}
      footer={c.reported && c.reportStatus !== 'Resolved' ? <>
        <Btn variant="secondary" onClick={onClose}>Close</Btn>
        {c.reportStatus !== 'Investigating' && <Btn variant="secondary" onClick={() => setAction('Investigating')}>Mark investigating</Btn>}
        <Btn onClick={() => setAction('Resolved')}>Resolve report</Btn>
      </> : <Btn variant="secondary" onClick={onClose}>Close</Btn>}>
      <DetailGrid items={[['Check ID', c.id], ['Product', d.product(c.productId)?.name || 'Serial not recognised'], ['Checked by', e ? <Link key="p" className="row-link" href={`/electricians/${e.id}`}>{e.name}</Link> : c.electricianId], ['City', c.city], ['Date', c.date], ['Result', <Status key="r">{c.result}</Status>]]} />
      <Section title="Serial registry" action={<div className="row-actions">{reg?.status !== 'Genuine' && <Btn small variant="secondary" icon={ShieldCheck} onClick={() => markSerial('Genuine')}>Mark authentic</Btn>}{reg?.status !== 'Counterfeit' && <Btn small variant="secondary" icon={ShieldX} onClick={() => markSerial('Counterfeit')}>Mark counterfeit</Btn>}</div>}>
        <p className="body-copy">{reg ? <>This serial is in the registry as <b>{reg.status}</b>. The app will show it as {reg.status === 'Genuine' ? '“Official UCIL Authentic Coil”' : '“Unrecognized / Suspected Fake”'}.</> : 'This serial is not in the genuine registry, so the app shows it as Unrecognized.'}</p>
      </Section>
      {c.reported && <Section title="Suspected fake report"><p className="body-copy">{c.note || 'No details provided.'}</p>{c.resolution && <p className="body-copy muted">Resolution: {c.resolution}</p>}</Section>}
      {!c.reported && c.note && <Section title="System note"><p className="body-copy">{c.note}</p></Section>}
      <Section title="Other checks of this serial">
        {sameSerial.length ? <Table headers={['Date', 'City', 'Result']} empty={false}>{sameSerial.map(x => <tr key={x.id}><td>{x.date}</td><td>{x.city}</td><td><Status>{x.result}</Status></td></tr>)}</Table> : <p className="body-copy muted">This serial has only been checked once.</p>}
      </Section>
      {action && <ConfirmDialog title={action === 'Resolved' ? 'Resolve fake coil report' : 'Mark as investigating'} message="This updates the investigation status of the report." confirmLabel="Save"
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
        <FilterSelect label="QR & scratch" value={method} onChange={setMethod} options={['QR', 'Scratch']} />
        <FilterSelect label="All statuses" value={status} onChange={setStatus} options={SCAN_STATUSES} />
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
      const pendingTx = s.ledgerId && d.ledger.find(t => t.id === s.ledgerId && t.status === 'Pending');
      d.update('rewardScans', s.id, { status: 'Credited', review: 'Approved', cash, xp, reviewNote: note, reviewedAt: nowStamp() });
      // A "Pending review" scan already shows its reward as pending in the app: complete that entry instead of adding a new one.
      if (pendingTx) d.setLedgerStatus(pendingTx.id, 'Completed', 'Approved after manual review');
      else if (cash) d.postLedger({ electricianId: s.electricianId, type: s.method === 'Scratch' ? 'Scratch reward' : 'QR reward', amount: cash, reference: s.id, note: 'Approved after manual review' });
      if (xp) d.postXp({ electricianId: s.electricianId, activity: s.method === 'Scratch' ? 'Scratch scan' : 'QR scan', xp, reference: s.id });
      const e = d.person(s.electricianId);
      if (e) d.update('electricians', e.id, { verifiedScans: Number(e.verifiedScans || 0) + 1 });
      d.notify(s.electricianId, 'Redemption', 'Reward credited', `${cash ? rs(cash) : 'Your reward'}${xp ? ` and ${xp} XP` : ''} added for code ${s.code} after review.`);
      d.log(`Approved flagged scan ${s.code}`, 'scan');
      toast(cash ? `Approved — ${rs(cash)} credited` : 'Scan approved');
    },
    reject: (s: Row, note: string) => {
      d.update('rewardScans', s.id, { review: 'Rejected', reviewNote: note, reviewedAt: nowStamp() });
      if (s.ledgerId) d.setLedgerStatus(s.ledgerId, 'Failed', `Rejected after review. ${note}`);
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
  const [kind, setKind] = useState('Needs review');
  const [action, setAction] = useState<{ s: Row; type: 'approve' | 'reject' } | null>(null);
  const flagged = d.rewardScans.filter(s => FLAG_STATUSES.includes(s.status) || s.review);
  const filters = ['Needs review', ...FLAG_STATUSES, 'Reviewed'];
  const match = (s: Row, k: string) => (k === 'Needs review' ? s.review === 'Pending review' : k === 'Reviewed' ? ['Approved', 'Rejected'].includes(s.review) : s.status === k);
  const rows = flagged.filter(s => match(s, kind));
  const countFor = (k: string) => flagged.filter(s => match(s, k)).length;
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

/* ---------- Genuine serial registry (Asal ki Pehchan Krn) ---------- */
function SerialRegistry() {
  const d = usePortal(), toast = useToast();
  const [q, setQ] = useState(''), [status, setStatus] = useState(''), [edit, setEdit] = useState<Row | 'new' | null>(null);
  const rows = d.coilSerials.filter(x => matches({ ...x, product: d.product(x.productId)?.name }, q) && (!status || x.status === status));
  const { shown, pager } = usePaged(rows, 10, [q, status]);
  const checks = (serial: string) => d.coilChecks.filter(c => c.serial === serial).length;
  return (
    <Card>
      <p className="card-note">The app’s “Asal ki Pehchan Krn” check looks up the scanned or typed serial here. Genuine serials show product, batch and manufacturing date; anything else shows “Unrecognized / Suspected Fake”.</p>
      <Toolbar>
        <SearchBox value={q} onChange={setQ} placeholder="Search serial, product, batch…" />
        <FilterSelect label="All statuses" value={status} onChange={setStatus} options={['Genuine', 'Counterfeit']} />
        <span className="toolbar-spacer" />
        <Btn icon={Plus} onClick={() => setEdit('new')}>Add serial</Btn>
      </Toolbar>
      <Table headers={['Serial', 'Product', 'Batch', 'Manufactured', 'Times checked', 'Status', '']} empty="No serials match.">
        {shown.map(x => (
          <tr key={x.id}>
            <td className="mono">{x.serial}</td><td>{d.product(x.productId)?.name || <span className="muted">—</span>}</td><td className="mono">{x.batch || '—'}</td><td>{x.manufactured || '—'}</td><td>{checks(x.serial)}</td>
            <td><Status>{x.status}</Status></td>
            <td><div className="row-actions">
              <button title="Edit" aria-label="Edit serial" onClick={() => setEdit(x)}><Pencil size={15} /></button>
              <button title={x.status === 'Genuine' ? 'Mark counterfeit' : 'Mark genuine'} aria-label="Toggle serial status" onClick={() => { const st = x.status === 'Genuine' ? 'Counterfeit' : 'Genuine'; d.update('coilSerials', x.id, { status: st }); d.log(`Serial ${x.serial} marked ${st.toLowerCase()}`, 'flag'); toast(`Serial marked ${st.toLowerCase()}`); }}>{x.status === 'Genuine' ? <ShieldX size={15} /> : <ShieldCheck size={15} />}</button>
            </div></td>
          </tr>
        ))}
      </Table>
      {pager}
      {edit && <RecordForm title={edit === 'new' ? 'Add serial to registry' : `Edit ${edit.serial}`} initial={edit === 'new' ? { status: 'Genuine' } : { ...edit, manufactured: toInputDate(edit.manufactured) }}
        fields={[
          { key: 'serial', label: 'Coil serial', required: true, full: true, placeholder: 'UCIL-2026-XXXX-XXXX' },
          { key: 'productId', label: 'Product', type: 'select', options: d.products.map(p => ({ value: p.id, label: p.name })) },
          { key: 'batch', label: 'Batch', type: 'select', options: d.qrBatches.map(b => ({ value: b.id, label: `${b.id} · ${b.name}` })) },
          { key: 'manufactured', label: 'Manufacturing date', type: 'date' },
          { key: 'status', label: 'Status', type: 'select', options: ['Genuine', 'Counterfeit'], required: true },
        ]}
        validate={r => (d.coilSerials.some(x => x.serial.toUpperCase() === String(r.serial).toUpperCase() && x.id !== r.id) ? 'This serial is already in the registry.' : null)}
        onSave={r => {
          const rec = { ...r, serial: String(r.serial).toUpperCase(), manufactured: fromInputDate(r.manufactured) };
          if (edit === 'new') d.add('coilSerials', { ...rec, id: d.nextId('CS') }); else d.update('coilSerials', r.id, rec);
          d.log(`Saved registry serial ${rec.serial}`, 'flag'); toast('Serial saved');
        }}
        onClose={() => setEdit(null)} />}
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
          <FilterSelect label="All statuses" value={status} onChange={setStatus} options={BATCH_STATUSES} />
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

/** App code formats: QR "UCIL-2026-XXXX-XXXX", scratch "SCR-XXXX-XXXXXX". */
export const qrCode = (b: Row, i: number) => `UCIL-2026-${String(b.id).replace(/\D/g, '').slice(-4).padStart(4, '0')}-${(i + 1).toString(36).toUpperCase().padStart(4, '0')}`;
export const scratchCode = (b: Row, i: number) => `SCR-${String(b.id).replace(/\D/g, '').slice(-4).padStart(4, '0')}-${String(i + 1).padStart(6, '0')}`;

/** Sample code export for a batch (demo: first 500 codes). Returns a toast message. */
export function downloadCodes(b: Row, p?: Row) {
  const n = Math.min(b.quantity, 500);
  const qr = b.type !== 'Scratch', sc = b.type !== 'QR';
  downloadCsv(`${b.id}-codes.csv`, ['Batch', 'SKU', ...(qr ? ['QR code'] : []), ...(sc ? ['Scratch code'] : []), 'Cash (PKR)', 'XP'],
    Array.from({ length: n }, (_, i) => [b.id, p?.sku || '', ...(qr ? [qrCode(b, i)] : []), ...(sc ? [scratchCode(b, i)] : []), b.cash, b.xp]));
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
        <Field label="Batch name" full><input className="input" value={f.name} placeholder="e.g. Dec 2026, 7/.029 Lahore plant" onChange={e => set('name', e.target.value)} /></Field>
        <Field label="Product / SKU"><select className="input" value={f.productId} disabled={!!b?.redeemed} onChange={e => pickProduct(e.target.value)}><option value="">Select product</option>{eligible.map(p => <option key={p.id} value={p.id}>{p.name} — {p.sku}</option>)}</select></Field>
        <Field label="Code type"><select className="input" value={f.type} onChange={e => set('type', e.target.value)}><option>QR + Scratch</option><option>QR</option><option>Scratch</option></select></Field>
        <Field label="Quantity"><input className="input" type="number" min={1} value={f.quantity} onChange={e => set('quantity', e.target.value)} /></Field>
        <Field label="Expiry date"><input className="input" type="date" value={f.expiry} onChange={e => set('expiry', e.target.value)} /></Field>
        <Field label="Cash reward per code (PKR)" hint="Defaults from the product"><input className="input" type="number" min={0} value={f.cash} onChange={e => set('cash', e.target.value)} /></Field>
        <Field label="XP per code"><input className="input" type="number" min={0} value={f.xp} onChange={e => set('xp', e.target.value)} /></Field>
        <Field label="Status" hint="Damaged / Ineligible / Suspicious make the app reject this batch’s codes with that outcome"><select className="input" value={f.status} onChange={e => set('status', e.target.value)}>{BATCH_STATUSES.map(x => <option key={x}>{x}</option>)}</select></Field>
      </div>
      {err && <p className="error-msg">{err}</p>}
    </Modal>
  );
}
