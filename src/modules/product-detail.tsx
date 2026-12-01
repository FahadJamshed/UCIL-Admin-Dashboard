'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Package, Pencil } from 'lucide-react';
import { ImageField, Thumb } from '@/components/image-field';
import { usePortal } from '@/components/portal-provider';
import { Btn, Card, DetailGrid, DetailHeader, Facts, RecordNotFound, Status, Table, Tabs, Toggle, useTab, useToast } from '@/components/ui';
import { rs } from '@/lib/format';
import { ProductForm } from './products';

const TABS = ['Specifications', 'Reward Scans'];

export function ProductDetail({ id }: { id: string }) {
  const d = usePortal(), toast = useToast();
  const [tab, setTab] = useTab(TABS);
  const [editing, setEditing] = useState(false);
  const p = d.product(id);
  if (!p) return <RecordNotFound what="product" back="/products" backLabel="Back to Products" />;
  const scans = d.rewardScans.filter(s => s.productId === p.id);

  return (
    <>
      <DetailHeader back="/products" backLabel="Back to Products" title={p.name}
        media={<Thumb src={p.image} icon={Package} size="lg" alt={p.name} />}
        badges={<><Status>{p.status}</Status><span className="tag">{p.category}</span><span className="mono">{p.sku}</span></>}
        actions={<Btn icon={Pencil} onClick={() => setEditing(true)}>Edit product</Btn>} />
      <Facts items={[['Size', p.sizeLabel], ['Coil length', `${p.coilLengthMeters} m`], ['Coil rate', rs(p.coilRatePkr)], ['Per meter', rs(p.ratePerMeterPkr)], ['Reward / coil', p.rewardEligible ? `${rs(p.cash)} + ${p.xp} XP` : 'Not eligible']]} />
      <Tabs tabs={TABS} active={tab} onChange={setTab} counts={{ 'Reward Scans': scans.length }} />
      {tab === 'Specifications' && (
        <div className="two-col">
          <Card title="Product detail sheet (as shown in app)">
            <DetailGrid items={[
              ['Product name', p.name], ['SKU', <span key="s" className="mono">{p.sku}</span>], ['Category', p.category], ['Size', p.sizeLabel],
              ['Conductor', p.conductor || '—'], ['Voltage rating', p.voltageRating || '—'], ['Max current', p.currentRatingAmps ? `${p.currentRatingAmps} A` : '—'], ['Coil length', `${p.coilLengthMeters} m`],
              ['Coil rate', rs(p.coilRatePkr)], ['Rate per meter', rs(p.ratePerMeterPkr)], ['Standard', p.standard || '—'], ['Applications', p.applications || '—'],
              ['Safety note', p.safetyNotes || '—'],
            ]} />
          </Card>
          <div>
            <Card title="Product image">
              <ImageField value={p.image} shape="square" hint="Shown on the app product card and detail sheet. Changes save immediately."
                onChange={v => { d.update('products', p.id, { image: v }); d.log(`${v ? 'Updated' : 'Removed'} image for ${p.name}`); toast(v ? 'Product image saved' : 'Product image removed'); }} />
            </Card>
            <Card title="App visibility & rewards">
              <div className="toggle-row"><span><b>Active in app</b><small>Inactive products are hidden from the catalog and Quotation Builder.</small></span><Toggle on={p.status === 'Active'} label="Active in app" onChange={v => { d.update('products', p.id, { status: v ? 'Active' : 'Inactive' }); toast(v ? 'Product shown in the app' : 'Product hidden from the app'); }} /></div>
              <div className="toggle-row"><span><b>Reward eligible</b><small>QR / scratch codes on this product credit cash and XP.</small></span><Toggle on={!!p.rewardEligible} label="Reward eligible" onChange={v => { d.update('products', p.id, { rewardEligible: v, ...(v ? {} : { cash: 0 }) }); toast(v ? 'Product is now reward eligible' : 'Rewards disabled for this product'); }} /></div>
              <DetailGrid items={[['Reward per coil', p.rewardEligible ? rs(p.cash) : '—'], ['XP per coil', p.rewardEligible ? p.xp : '—']]} />
            </Card>
          </div>
        </div>
      )}
      {tab === 'Reward Scans' && (
        <Card title="Reward scans for this product">
          <Table headers={['Code', 'Electrician', 'City', 'Date', 'Reward', 'Status']} empty="No scans recorded for this product.">
            {scans.map(s => <tr key={s.id}><td><Link className="row-link mono" href={`/coil-verification?tab=reward-scans&open=${s.id}`}>{s.code}</Link></td><td><Link className="row-link" href={`/electricians/${s.electricianId}`}>{d.person(s.electricianId)?.name || s.electricianId}</Link></td><td>{s.city}</td><td>{s.date}</td><td>{s.status === 'Valid' ? rs(s.cash) : '—'}</td><td><Status>{s.status}</Status></td></tr>)}
          </Table>
        </Card>
      )}
      {editing && <ProductForm p={p} onClose={() => setEditing(false)} />}
    </>
  );
}
