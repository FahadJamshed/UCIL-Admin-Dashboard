'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Info, Pencil, Plus, Trash2 } from 'lucide-react';
import { Row, usePortal } from '@/components/portal-provider';
import { RecordForm } from '@/components/record-form';
import { Btn, Card, FilterSelect, PageHead, SearchBox, Status, Table, Tabs, Toggle, Toolbar, matches, useOpenRedirect, usePaged, useTab, useToast } from '@/components/ui';
import { num, rs } from '@/lib/format';

const TABS = ['Product Catalog', 'Categories', 'QR Batch Linking'];

export default function Products() {
  const d = usePortal();
  const [tab, setTab] = useTab(TABS);
  const router = useRouter();
  useOpenRedirect('/products');
  const [creating, setCreating] = useState(false);
  return (
    <>
      <PageHead title="Products" sub="UCIL cable catalog shown in the app — specifications, reward eligibility and calculator visibility."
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
  const d = usePortal(), toast = useToast(), router = useRouter();
  const [q, setQ] = useState(''), [cat, setCat] = useState(''), [status, setStatus] = useState(''), [elig, setElig] = useState('');
  const rows = useMemo(() => d.products.filter(p => matches(p, q) && (!cat || p.category === cat) && (!status || p.status === status) && (!elig || (elig === 'Reward eligible') === p.rewardEligible)), [d.products, q, cat, status, elig]);
  const { shown, pager } = usePaged(rows, 10, [q, cat, status, elig]);
  return (
    <Card>
      <Toolbar>
        <SearchBox value={q} onChange={setQ} placeholder="Search name or SKU…" />
        <FilterSelect label="All categories" value={cat} onChange={setCat} options={d.categories.map(c => c.name)} />
        <FilterSelect label="Any eligibility" value={elig} onChange={setElig} options={['Reward eligible', 'Not eligible']} />
        <FilterSelect label="All statuses" value={status} onChange={setStatus} options={['Active', 'Inactive']} />
      </Toolbar>
      <Table headers={['Product', 'Category', 'Size · Coil', 'Price', 'Reward', 'Calculator', 'Status']}>
        {shown.map(p => (
          <tr key={p.id} className="clickable" onClick={() => router.push(`/products/${p.id}`)}>
            <td><b>{p.name}</b><small className="subcell mono">{p.sku}</small></td><td>{p.category}</td>
            <td>{p.size}<small className="subcell">{p.coilLength} m coil</small></td><td>{rs(p.price)}</td>
            <td>{p.rewardEligible ? <>{rs(p.cash)}<small className="subcell">+{p.xp} XP</small></> : <span className="muted">Not eligible</span>}</td>
            <td onClick={e => e.stopPropagation()}><Toggle on={!!p.calculator} label={`Calculator visibility for ${p.name}`} onChange={v => { d.update('products', p.id, { calculator: v }); toast(`${p.name} ${v ? 'shown in' : 'hidden from'} calculator`); }} /></td>
            <td><Status>{p.status}</Status></td>
          </tr>
        ))}
      </Table>
      {pager}
    </Card>
  );
}

export function ProductForm({ p, onClose, onCreated }: { p?: Row; onClose: () => void; onCreated?: (id: string) => void }) {
  const d = usePortal(), toast = useToast();
  return (
    <RecordForm title={p ? 'Edit product' : 'Add product'}
      initial={p || { category: d.categories[0]?.name, conductor: 'Copper', insulation: 'PVC', coilLength: 90, rewardEligible: true, calculator: true, status: 'Active', cash: 0, xp: 0 }}
      fields={[
        { key: 'name', label: 'Product name', required: true, full: true },
        { key: 'sku', label: 'SKU', required: true },
        { key: 'category', label: 'Category', type: 'select', options: d.categories.map(c => c.name), required: true },
        { key: 'size', label: 'Size', required: true, placeholder: 'e.g. 2.5 mm²' },
        { key: 'coilLength', label: 'Coil length (m)', type: 'number', required: true },
        { key: 'conductor', label: 'Conductor' },
        { key: 'insulation', label: 'Insulation' },
        { key: 'voltage', label: 'Voltage rating', placeholder: 'e.g. 450/750 V' },
        { key: 'price', label: 'Price / rate (Rs.)', type: 'number', required: true },
        { key: 'cash', label: 'Default cash reward / code', type: 'number', hint: 'Used as the default for new QR batches' },
        { key: 'xp', label: 'Default XP / code', type: 'number' },
        { key: 'rewardEligible', label: 'Reward eligible', type: 'toggle' },
        { key: 'calculator', label: 'Show in cable calculator', type: 'toggle' },
        { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] },
      ]}
      validate={r => d.products.some(x => x.sku.toLowerCase() === String(r.sku).toLowerCase() && x.id !== p?.id) ? 'This SKU already exists.' : null}
      onSave={r => {
        if (p) d.update('products', p.id, r); else { const id = `P-${String(d.products.length + 1).padStart(3, '0')}`; d.add('products', { ...r, id }); onCreated?.(id); }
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
      <Table headers={['Category', 'Description', 'Products', '']}>
        {d.categories.map(c => (
          <tr key={c.id}><td><b>{c.name}</b></td><td className="wrap">{c.description}</td><td>{count(c.name)}</td>
            <td><div className="row-actions">
              <button aria-label="Edit category" onClick={() => setEdit(c)}><Pencil size={15} /></button>
              <button aria-label="Delete category" title={count(c.name) ? 'Move products out of this category first' : 'Delete'} disabled={count(c.name) > 0} onClick={() => { d.remove('categories', c.id); toast('Category deleted'); }}><Trash2 size={15} /></button>
            </div></td></tr>
        ))}
      </Table>
      {edit && <RecordForm title={edit === 'new' ? 'Add category' : 'Edit category'} initial={edit === 'new' ? {} : edit}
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
