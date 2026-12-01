'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Download, QrCode, ShieldAlert, ShieldCheck, ShieldX } from 'lucide-react';
import { Row, usePortal } from '@/components/portal-provider';
import {
  Btn, Card, ConfirmDialog, DetailGrid, FilterSelect, Modal, PageHead, SearchBox, Section,
  Status, Table, Tabs, Timeline, Toolbar, matches, unique, useOpen, usePaged, useTab, useToast,
} from '@/components/ui';
import { downloadCsv, num, rs } from '@/lib/format';

const TABS = ['Coil Authenticity', 'Reward Scans'];
export const SCAN_STATUSES = ['Valid', 'Invalid'];

export default function CoilVerification() {
  const d = usePortal();
  const [tab, setTab] = useTab(TABS);
  const [open, setOpen] = useOpen();
  const openReports = d.coilChecks.filter(c => c.reported && c.reportStatus !== 'Resolved').length;
  const coil = open ? d.coilChecks.find(c => c.id === open) : undefined;
  const scan = open ? d.rewardScans.find(s => s.id === open) : undefined;

  return (
    <>
      <PageHead title="Coil Verification & QR" sub="Asal ki Pehchan Karein (coil authenticity check verified via UCIL’s system) is kept separate from reward QR and scratch-code scanning (Valid / Invalid)." />
      <Tabs tabs={TABS} active={tab} onChange={setTab} counts={{ 'Coil Authenticity': openReports }} />
      {tab === 'Coil Authenticity' && <CoilAuthenticity onOpen={setOpen} />}
      {tab === 'Reward Scans' && <RewardScans onOpen={setOpen} />}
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
        <div><QrCode size={16} /><b>{d.coilChecks.length}</b><span>Total checks</span></div>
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
  return (
    <Modal wide title={`Coil check · ${c.serial}`} sub={`${c.result}${c.reported ? ` · fake coil report ${String(c.reportStatus || 'Open').toLowerCase()}` : ''}`} onClose={onClose}
      footer={c.reported && c.reportStatus !== 'Resolved' ? <>
        <Btn variant="secondary" onClick={onClose}>Close</Btn>
        {c.reportStatus !== 'Investigating' && <Btn variant="secondary" onClick={() => setAction('Investigating')}>Mark investigating</Btn>}
        <Btn onClick={() => setAction('Resolved')}>Resolve report</Btn>
      </> : <Btn variant="secondary" onClick={onClose}>Close</Btn>}>
      <DetailGrid items={[['Check ID', c.id], ['Product', d.product(c.productId)?.name || 'Serial not recognised'], ['Checked by', e ? <Link key="p" className="row-link" href={`/electricians/${e.id}`}>{e.name}</Link> : c.electricianId], ['City', c.city], ['Date', c.date], ['Result', <Status key="r">{c.result}</Status>]]} />
      <Section title="UCIL system verification">
        <p className="body-copy">{c.result === 'Genuine' ? 'Verified through UCIL’s system as an “Official UCIL Authentic Coil”.' : 'Checked against UCIL’s system and returned “Unrecognized / Suspected Fake”.'}</p>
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
  const validCount = d.rewardScans.filter(s => s.status === 'Valid').length;
  const invalidCount = d.rewardScans.filter(s => s.status === 'Invalid').length;
  const exportCsv = () => downloadCsv('reward-scans.csv', ['ID', 'Code', 'Method', 'Electrician', 'Product', 'City', 'Date', 'Cash', 'XP', 'Status'], rows.map(s => [s.id, s.code, s.method, s.electricianId, d.product(s.productId)?.sku || '', s.city, s.date, s.status === 'Valid' ? s.cash : 0, s.status === 'Valid' ? s.xp : 0, s.status]));
  return (
    <>
      <div className="stat-strip">
        <div><QrCode size={16} /><b>{num(d.rewardScans.length)}</b><span>Total Scans</span></div>
        <div><ShieldCheck size={16} className="good" /><b>{num(validCount)}</b><span>Valid Scans</span></div>
        <div><ShieldX size={16} className="bad" /><b>{num(invalidCount)}</b><span>Invalid Scans</span></div>
      </div>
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
              <td>{s.status === 'Valid' ? <>{rs(s.cash)}<small className="subcell">+{s.xp} XP</small></> : '—'}</td>
              <td><Status>{s.status}</Status></td>
            </tr>
          ))}
        </Table>
        {pager}
      </Card>
    </>
  );
}

export function ScanModal({ s, onClose }: { s: Row; onClose: () => void }) {
  const d = usePortal();
  const e = d.person(s.electricianId), p = d.product(s.productId);
  const history = [{ title: `Verified via UCIL system (${s.status})`, date: s.date, note: s.reason }];
  return (
    <Modal wide title={`Reward scan · ${s.code}`} sub={s.status} onClose={onClose}
      footer={<Btn variant="secondary" onClick={onClose}>Close</Btn>}>
      <DetailGrid items={[
        ['Scan ID', s.id], ['Method', s.method],
        ['Electrician', e ? <Link key="e" className="row-link" href={`/electricians/${e.id}`}>{e.name}</Link> : s.electricianId], ['City', s.city],
        ['Product', p ? `${p.name} (${p.sku})` : '—'], ['Verification', 'UCIL system'],
        ['Status', <Status key="st">{s.status}</Status>],
        ['Cash reward', s.status === 'Valid' && s.cash ? rs(s.cash) : '—'],
        ['XP', s.status === 'Valid' && s.xp ? s.xp : '—'],
      ]} />
      {s.reason && <Section title="Reason"><p className="body-copy">{s.reason}</p></Section>}
      <Section title="History"><Timeline items={history} /></Section>
    </Modal>
  );
}
