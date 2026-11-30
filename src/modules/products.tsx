'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Info, Package, Pencil, Percent, Plus, Trash2 } from 'lucide-react';
import { Thumb } from '@/components/image-field';
import { Row, usePortal } from '@/components/portal-provider';
import { RecordForm } from '@/components/record-form';
import { Btn, Card, FilterSelect, PageHead, SearchBox, Status, Table, Tabs, Toggle, Toolbar, matches, useOpenRedirect, usePaged, useTab, useToast } from '@/components/ui';
import { num, rs } from '@/lib/format';

const TABS = ['Product Catalog', 'Categories', 'QR Batch Linking'];

export default function Products() {
  const [tab, setTab] = useTab(TABS);
  const router = useRouter();
  useOpenRedirect('/products');
  const [creating, setCreating] = useState(false);
  return (
    <>
      <PageHead title="Products" sub="UCIL cable catalog and list rates. These rates feed the app’s Products tab and the Cable Calculator directly."
        actions={tab === 'Product Catalog' ? <Btn icon={Plus} onClick={() => setCreating(true)}>Add product</Btn> : undefined} />
      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      {tab === 'Product Catalog' && <Catalog />}
      {tab === 'Categories' && <Categories />}
      {tab === 'QR Batch Linking' && <BatchLinking />}
      {creating && <ProductForm onClose={() => setCreating(false)} onCreated={id => router.push(`/products/${id}`)} />}
    </>
  );
}

function Catalog() {
  const d = usePortal(), router = useRouter();
  const [q, setQ] = useState(''), [cat, setCat] = useState(''), [status, setStatus] = useState(''), [elig, setElig] = useState('');
  const [bulk, setBulk] = useState(false);
  const rows = useMemo(() => d.products.filter(p => matches(p, q) && (!cat || p.category === cat) && (!status || p.status === status) && (!elig || (elig === 'Reward eligible') === p.rewardEligible)), [d.products, q, cat, status, elig]);
  const { shown, pager } = usePaged(rows, 10, [q, cat, status, elig]);
  return (
    <Card>
      <Toolbar>
        <SearchBox value={q} onChange={setQ} placeholder="Search name, SKU or size…" />
        <FilterSelect label="All categories" value={cat} onChange={setCat} options={d.categories.map(c => c.name)} />
        <FilterSelect label="Any eligibility" value={elig} onChange={setElig} options={['Reward eligible', 'Not eligible']} />
        <FilterSelect label="All statuses" value={status} onChange={setStatus} options={['Active', 'Inactive']} />
        <span className="toolbar-spacer" />
        <Btn variant="secondary" icon={Percent} onClick={() => setBulk(true)}>Bulk rate update</Btn>
      </Toolbar>
      <Table headers={['Product', 'Category', 'Size · Coil', 'Coil rate', 'Per meter', 'Reward / coil', 'Status']}>
        {shown.map(p => (
          <tr key={p.id} className="clickable" onClick={() => router.push(`/products/${p.id}`)}>
            <td><div className="thumb-cell"><Thumb src={p.image} icon={Package} /><span><b>{p.name}</b><small className="subcell mono">{p.sku}</small></span></div></td><td>{p.category}</td>
            <td>{p.sizeLabel}<small className="subcell">{p.coilLengthMeters} m coil{p.currentRatingAmps ? ` · ${p.currentRatingAmps} A` : ''}</small></td>
            <td><b>{rs(p.coilRatePkr)}</b></td><td>{rs(p.ratePerMeterPkr)}</td>
            <td>{p.rewardEligible ? <>{rs(p.cash)}<small className="subcell">+{p.xp} XP</small></> : <span className="muted">Not eligible</span>}</td>
            <td><Status>{p.status}</Status></td>
          </tr>
        ))}
      </Table>
      {pager}
      {bulk && <BulkRates onClose={() => setBulk(false)} />}
    </Card>
  );
}

/** Raises or lowers coil and per-meter list rates by a percentage, for one category or the whole catalog. */
function BulkRates({ onClose }: { onClose: () => void }) {
  const d = usePortal(), toast = useToast();
  return (
    <RecordForm title="Bulk rate update" sub="Changes coil and per-meter list rates. New rates show in the app catalog and calculator immediately." saveLabel="Update rates"
      initial={{ category: '', percent: '' }}
      fields={[
        { key: 'category', label: 'Apply to', type: 'select', options: [{ value: '*', label: 'All products' }, ...d.categories.map(c => ({ value: c.name, label: c.name }))], required: true },
        { key: 'percent', label: 'Change (%)', required: true, placeholder: 'e.g. 5 or -3', hint: 'Rates are rounded to the nearest rupee' },
      ]}
      validate={r => { const v = Number(r.percent); return !v || isNaN(v) ? 'Enter a non-zero percentage.' : v <= -100 ? 'Rates cannot drop by 100% or more.' : null; }}
      onSave={r => {
        const f = 1 + Number(r.percent) / 100;
        const targets = d.products.filter(p => r.category === '*' || p.category === r.category);
        targets.forEach(p => d.update('products', p.id, { coilRatePkr: Math.round(p.coilRatePkr * f), ratePerMeterPkr: Math.round(p.ratePerMeterPkr * f) }));
        d.log(`Bulk rate update ${Number(r.percent) > 0 ? '+' : ''}${r.percent}% on ${r.category === '*' ? 'all products' : r.category}`);
        toast(`Rates updated for ${targets.length} product${targets.length === 1 ? '' : 's'}`);
      }}
      onClose={onClose} />
  );
}

export function ProductForm({ p, onClose, onCreated }: { p?: Row; onClose: () => void; onCreated?: (id: string) => void }) {
  const d = usePortal(), toast = useToast();
  return (
    <RecordForm title={p ? 'Edit product' : 'Add product'}
      initial={p ? { ...p } : { category: d.categories[0]?.name, conductor: 'Annealed copper', voltageRating: '450/750 V', coilLengthMeters: 90, rewardEligible: true, status: 'Active', cash: 0, xp: 0 }}
      fields={[
        { key: 'image', label: 'Product image', type: 'image', shape: 'square', hint: 'Shown on the app product card and detail sheet. Square photo on a plain background works best (at least 800 × 800).' },
        { key: 'name', label: 'Product name', required: true, full: true },
        { key: 'sku', label: 'SKU', required: true },
        { key: 'category', label: 'Category', type: 'select', options: d.categories.map(c => c.name), required: true },
        { key: 'sizeLabel', label: 'Size', required: true, placeholder: 'e.g. 7/.029 or 4mm² DC' },
        { key: 'coilLengthMeters', label: 'Coil length (m)', type: 'number', required: true },
        { key: 'coilRatePkr', label: 'Coil rate (PKR)', type: 'number', required: true },
        { key: 'ratePerMeterPkr', label: 'Rate per meter (PKR)', type: 'number', required: true, hint: 'Used when the calculator is set to meters' },
        { key: 'conductor', label: 'Conductor' },
        { key: 'voltageRating', label: 'Voltage rating', placeholder: 'e.g. 450/750 V' },
        { key: 'currentRatingAmps', label: 'Max current (A)', type: 'number' },
        { key: 'standard', label: 'Standard', placeholder: 'e.g. PS IEC 60227' },
        { key: 'applications', label: 'Applications', full: true, placeholder: 'Comma separated, e.g. Lighting circuits, switchboards' },
        { key: 'safetyNotes', label: 'Safety note', type: 'textarea' },
        { key: 'rewardEligible', label: 'Reward eligible', type: 'toggle' },
        { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] },
        { key: 'cash', label: 'Reward per coil (PKR)', type: 'number', hint: 'Shown as the indicative reward; default for new QR batches' },
        { key: 'xp', label: 'XP per coil', type: 'number' },
      ]}
      validate={r => d.products.some(x => x.sku.toLowerCase() === String(r.sku).toLowerCase() && x.id !== p?.id) ? 'This SKU already exists.' : !r.rewardEligible && Number(r.cash) > 0 ? 'Set the reward to 0 for products that are not reward eligible.' : null}
      onSave={r => {
        if (p) d.update('products', p.id, r); else { const id = d.nextId('prod'); d.add('products', { ...r, id }); onCreated?.(id); }
        d.log(`${p ? 'Updated' : 'Added'} product ${r.name}`); toast('Product saved');
      }}
      onClose={onClose} />
  );
}

function Categories() {
  const d = usePortal(), toast = useToast();
  const [edit, setEdit] = useState<Row | 'new' | null>(null);
  const count = (name: string) => d.products.filter(p => p.category === name).length;
  return (
    <Card title="Categories" action={<Btn small icon={Plus} onClick={() => setEdit('new')}>Add category</Btn>}>
      <p className="card-note">Categories appear as filter pills in the app’s Products tab. Hide a category to remove its pill without deleting it.</p>
      <Table headers={['Category', 'Description', 'Products', 'Shown in app', '']}>
        {d.categories.map(c => (
          <tr key={c.id}><td><b>{c.name}</b></td><td className="wrap">{c.description}</td><td>{count(c.name)}</td>
            <td><Toggle on={c.status !== 'Hidden'} label={`Show ${c.name} in app`} onChange={v => { d.update('categories', c.id, { status: v ? 'Active' : 'Hidden' }); toast(`${c.name} ${v ? 'shown in' : 'hidden from'} the app`); }} /></td>
            <td><div className="row-actions">
              <button aria-label="Edit category" onClick={() => setEdit(c)}><Pencil size={15} /></button>
              <button aria-label="Delete category" title={count(c.name) ? 'Move products out of this category first' : 'Delete'} disabled={count(c.name) > 0} onClick={() => { d.remove('categories', c.id); toast('Category deleted'); }}><Trash2 size={15} /></button>
            </div></td></tr>
        ))}
      </Table>
      {edit && <RecordForm title={edit === 'new' ? 'Add category' : 'Edit category'} initial={edit === 'new' ? { status: 'Active' } : edit}
        fields={[{ key: 'name', label: 'Name', required: true, full: true }, { key: 'description', label: 'Description', full: true }]}
        validate={r => d.categories.some(x => x.name.toLowerCase() === String(r.name).toLowerCase() && x.id !== r.id) ? 'A category with this name exists.' : null}
        onSave={r => {
          if (edit === 'new') d.add('categories', { ...r, id: d.nextId('PC') });
          else { d.update('categories', r.id, r); if (edit.name !== r.name) d.products.filter(p => p.category === edit.name).forEach(p => d.update('products', p.id, { category: r.name })); }
          toast('Category saved');
        }}
        onClose={() => setEdit(null)} />}
    </Card>
  );
}

function BatchLinking() {
  const d = usePortal(), router = useRouter();
  return (
    <Card>
      <div className="callout info"><Info size={16} /><span>QR and scratch batches are created and managed in <Link className="row-link" href="/coil-verification?tab=qr-scratch-batches">Coil Verification & QR → QR & Scratch Batches</Link>. This view shows which products they’re linked to.</span></div>
      <Table headers={['Product', 'Reward eligible', 'Batches', 'Active batches', 'Codes generated', 'Redeemed']}>
        {d.products.map(p => {
          const bs = d.qrBatches.filter(b => b.productId === p.id);
          return (
            <tr key={p.id} className="clickable" onClick={() => router.push(`/products/${p.id}?tab=qr-batches`)}>
              <td><b>{p.name}</b><small className="subcell mono">{p.sku}</small></td><td>{p.rewardEligible ? 'Yes' : <span className="muted">No</span>}</td>
              <td>{bs.length}</td><td>{bs.filter(b => b.status === 'Active').length}</td><td>{num(bs.reduce((n, b) => n + b.quantity, 0))}</td><td>{num(bs.reduce((n, b) => n + b.redeemed, 0))}</td>
            </tr>
          );
        })}
      </Table>
    </Card>
  );
}
