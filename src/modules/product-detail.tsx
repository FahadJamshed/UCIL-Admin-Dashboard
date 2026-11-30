'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Pencil } from 'lucide-react';
import { usePortal } from '@/components/portal-provider';
import { Btn, Card, DetailGrid, DetailHeader, Facts, RecordNotFound, Status, Table, Tabs, Toggle, useTab, useToast } from '@/components/ui';
import { num, rs } from '@/lib/format';
import { ProductForm } from './products';

const TABS = ['Specifications', 'QR Batches', 'Reward Scans'];

export function ProductDetail({ id }: { id: string }) {
  const d = usePortal(), toast = useToast();
  const [tab, setTab] = useTab(TABS);
  const [editing, setEditing] = useState(false);
  const p = d.product(id);
  if (!p) return <RecordNotFound what="product" back="/products" backLabel="Back to Products" />;
  const batches = d.qrBatches.filter(b => b.productId === p.id);
  const scans = d.rewardScans.filter(s => s.productId === p.id);

  return (
    <>
      <DetailHeader back="/products" backLabel="Back to Products" title={p.name}
        badges={<><Status>{p.status}</Status><span className="tag">{p.category}</span><span className="mono">{p.sku}</span></>}
        actions={<Btn icon={Pencil} onClick={() => setEditing(true)}>Edit product</Btn>} />
      <Facts items={[['Size', p.size], ['Coil length', `${p.coilLength} m`], ['Price / rate', rs(p.price)], ['Reward / code', p.rewardEligible ? `${rs(p.cash)} + ${p.xp} XP` : 'Not eligible'], ['QR batches', batches.length], ['Credited scans', scans.filter(s => s.status === 'Credited').length]]} />
      <Tabs tabs={TABS} active={tab} onChange={setTab} counts={{ 'QR Batches': batches.length }} />
      {tab === 'Specifications' && (
        <div className="two-col">
          <Card title="Specifications">
            <DetailGrid items={[['Product name', p.name], ['SKU', <span key="s" className="mono">{p.sku}</span>], ['Category', p.category], ['Size', p.size], ['Conductor', p.conductor], ['Insulation', p.insulation], ['Voltage rating', p.voltage || '—'], ['Coil length', `${p.coilLength} m`], ['Price / rate', rs(p.price)]]} />
          </Card>
          <Card title="App visibility & rewards">
            <div className="toggle-row"><span><b>Reward eligible</b><small>QR / scratch codes on this product credit rewards.</small></span><Toggle on={!!p.rewardEligible} label="Reward eligible" onChange={v => { d.update('products', p.id, { rewardEligible: v }); toast(v ? 'Product is now reward eligible' : 'Rewards disabled for this product'); }} /></div>
            <div className="toggle-row"><span><b>Show in cable calculator</b><small>Lists the product in the app’s calculator.</small></span><Toggle on={!!p.calculator} label="Calculator visibility" onChange={v => { d.update('products', p.id, { calculator: v }); toast(v ? 'Shown in calculator' : 'Hidden from calculator'); }} /></div>
            <DetailGrid items={[['Default cash / code', p.rewardEligible ? rs(p.cash) : '—'], ['Default XP / code', p.rewardEligible ? p.xp : '—']]} />
          </Card>
        </div>
      )}
      {tab === 'QR Batches' && (
        <Card title="Linked QR & scratch batches" action={<Link className="text-link" href="/coil-verification?tab=qr-scratch-batches">Manage batches <ArrowRight size={13} /></Link>}>
          <Table headers={['Batch', 'Type', 'Codes', 'Redeemed', 'Expiry', 'Status']} empty="No batches for this product yet. Batches are created in Coil Verification & QR.">
            {batches.map(b => <tr key={b.id}><td><Link className="row-link" href={`/coil-verification/batches/${b.id}`}>{b.name}</Link><small className="subcell mono">{b.id}</small></td><td>{b.type}</td><td>{num(b.quantity)}</td><td>{num(b.redeemed)}</td><td>{b.expiry}</td><td><Status>{b.status}</Status></td></tr>)}
          </Table>
        </Card>
      )}
      {tab === 'Reward Scans' && (
        <Card title="Reward scans for this product">
          <Table headers={['Code', 'Electrician', 'City', 'Date', 'Reward', 'Status']} empty="No scans recorded for this product.">
            {scans.map(s => <tr key={s.id}><td><Link className="row-link mono" href={`/coil-verification?tab=reward-scans&open=${s.id}`}>{s.code}</Link></td><td><Link className="row-link" href={`/electricians/${s.electricianId}`}>{d.person(s.electricianId)?.name || s.electricianId}</Link></td><td>{s.city}</td><td>{s.date}</td><td>{s.status === 'Credited' ? rs(s.cash) : '—'}</td><td><Status>{s.status}</Status></td></tr>)}
          </Table>
        </Card>
      )}
      {editing && <ProductForm p={p} onClose={() => setEditing(false)} />}
    </>
  );
}
