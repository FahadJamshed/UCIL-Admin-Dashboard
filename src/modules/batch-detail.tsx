'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Download, Pause, Pencil, Play } from 'lucide-react';
import { usePortal } from '@/components/portal-provider';
import { ActionMenu, Btn, Card, DetailHeader, Facts, RecordNotFound, Status, Table, Tabs, useOpen, useTab, useToast } from '@/components/ui';
import { num, rs } from '@/lib/format';
import { BatchForm, FLAG_STATUSES, ScanModal, downloadCodes } from './coil-verification';

const TABS = ['Redemptions', 'Flagged Codes'];
const BACK = '/coil-verification?tab=qr-scratch-batches';

export function BatchDetail({ id }: { id: string }) {
  const d = usePortal(), toast = useToast();
  const [tab, setTab] = useTab(TABS);
  const [open, setOpen] = useOpen();
  const [editing, setEditing] = useState(false);
  const b = d.qrBatches.find(x => x.id === id);
  if (!b) return <RecordNotFound what="QR batch" back={BACK} backLabel="Back to QR & Scratch Batches" />;

  const p = d.product(b.productId);
  const scans = d.rewardScans.filter(s => s.batchId === b.id);
  const flagged = scans.filter(s => FLAG_STATUSES.includes(s.status) || s.review);
  const rows = tab === 'Redemptions' ? scans : flagged;
  const pct = b.quantity ? Math.round((b.redeemed / b.quantity) * 100) : 0;
  const toggle = () => { const s = b.status === 'Active' ? 'Paused' : 'Active'; d.update('qrBatches', b.id, { status: s }); d.log(`Batch ${b.id} ${s.toLowerCase()}`); toast(`Batch ${s === 'Active' ? 'activated' : 'paused'}`); };
  const scan = open ? d.rewardScans.find(s => s.id === open) : undefined;

  return (
    <>
      <DetailHeader back={BACK} backLabel="Back to QR & Scratch Batches" title={b.name}
        badges={<><Status>{b.status}</Status><span className="tag">{b.type}</span><span className="mono">{b.id}</span></>}
        actions={<>
          {['Paused', 'Draft'].includes(b.status) && <Btn icon={Play} onClick={toggle}>Activate</Btn>}
          <Btn variant="secondary" icon={Download} onClick={() => toast(downloadCodes(b, p))}>Download codes</Btn>
          <Btn variant="secondary" icon={Pencil} onClick={() => setEditing(true)}>Edit batch</Btn>
          <ActionMenu items={[{ label: 'Pause batch', icon: Pause, onClick: toggle, hidden: b.status !== 'Active' }]} />
        </>} />

      <Facts items={[
        ['Product / SKU', p ? <Link key="p" className="row-link" href={`/products/${p.id}`}>{p.name}<small className="subcell mono">{p.sku}</small></Link> : '—'],
        ['Codes generated', num(b.quantity)],
        ['Redeemed', <span key="r">{num(b.redeemed)} · {pct}%<span className="progress"><i style={{ width: `${pct}%` }} /></span></span>],
        ['Remaining', num(b.quantity - b.redeemed)], ['Reward / code', `${rs(b.cash)} + ${b.xp} XP`], ['Created', b.created], ['Expiry', b.expiry],
      ]} />

      <Tabs tabs={TABS} active={tab} onChange={setTab} counts={{ 'Flagged Codes': flagged.length }} />
      <Card>
        <Table headers={['Code', 'Method', 'Electrician', 'City', 'Date', 'Reward', 'Status']} empty={tab === 'Redemptions' ? 'No codes from this batch have been scanned yet.' : 'No flagged codes in this batch.'}>
          {rows.map(s => (
            <tr key={s.id} className="clickable" onClick={() => setOpen(s.id)}>
              <td className="mono">{s.code}</td><td>{s.method}</td>
              <td><Link className="row-link" href={`/electricians/${s.electricianId}`} onClick={e => e.stopPropagation()}>{d.person(s.electricianId)?.name || s.electricianId}</Link></td>
              <td>{s.city}</td><td>{s.date}</td><td>{s.status === 'Credited' ? rs(s.cash) : '—'}</td>
              <td><Status>{s.status}</Status>{s.review && <small className="subcell">{s.review}</small>}</td>
            </tr>
          ))}
        </Table>
        <p className="card-note top-gap">Showing scans recorded in this demo. The redeemed counter reflects all redemptions reported by the app.</p>
      </Card>
      {scan && <ScanModal s={scan} onClose={() => setOpen(null)} />}
      {editing && <BatchForm b={b} onClose={() => setEditing(false)} />}
    </>
  );
}
