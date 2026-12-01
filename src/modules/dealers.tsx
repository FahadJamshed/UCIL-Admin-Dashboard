'use client';
import { useMemo, useState } from 'react';
import { Pencil, Plus, ShieldCheck } from 'lucide-react';
import { CITIES } from '@/data/seed';
import { Row, usePortal } from '@/components/portal-provider';
import { RecordForm } from '@/components/record-form';
import { Btn, Card, FilterSelect, PageHead, SearchBox, Table, Toggle, Toolbar, matches, unique, useOpen, usePaged, useToast } from '@/components/ui';

export default function Dealers() {
  const d = usePortal(), toast = useToast();
  const [open, setOpen] = useOpen();
  const [q, setQ] = useState(''), [city, setCity] = useState(''), [status, setStatus] = useState('');
  const [adding, setAdding] = useState(false);
  const rows = useMemo(() => d.dealers.filter(x => matches(x, q) && (!city || x.city === city) && (!status || x.status === status)), [d.dealers, q, city, status]);
  const { shown, pager } = usePaged(rows, 10, [q, city, status]);
  const editing = open ? d.dealers.find(x => x.id === open) : undefined;
  const save = (r: Row, existing?: Row) => {
    if (existing) d.update('dealers', existing.id, r); else d.add('dealers', { ...r, id: d.nextId('D') });
    d.log(`${existing ? 'Updated' : 'Added'} dealer ${r.name}`); toast('Dealer saved');
  };

  return (
    <>
      <PageHead title="Dealers / Stores" sub="Authorized UCIL shops listed in the app’s Products → Nearby Shops tab (simple list: call and copy address, no map or stock)." actions={<Btn icon={Plus} onClick={() => setAdding(true)}>Add dealer</Btn>} />
      <Card>
        <Toolbar>
          <SearchBox value={q} onChange={setQ} placeholder="Search name, area, address…" />
          <FilterSelect label="All cities" value={city} onChange={setCity} options={unique(d.dealers, 'city')} />
          <FilterSelect label="All statuses" value={status} onChange={setStatus} options={['Active', 'Inactive']} />
        </Toolbar>
        <Table headers={['Dealer', 'City / Area', 'Phone', 'Hours', 'Authorized badge', 'Listed in app', '']}>
          {shown.map(x => (
            <tr key={x.id}>
              <td><b>{x.name}</b><small className="subcell">{x.address}</small></td><td>{x.city}<small className="subcell">{x.area}</small></td><td><a className="row-link mono" href={`tel:${String(x.phone).replace(/[^\d+]/g, '')}`}>{x.phone}</a></td><td>{x.hours}</td>
              <td><Toggle on={!!x.isAuthorized} label={`${x.name} authorized`} onChange={v => { d.update('dealers', x.id, { isAuthorized: v }); toast(v ? `${x.name} shows the Authorized badge` : `Authorized badge removed from ${x.name}`); }} />{x.isAuthorized && <ShieldCheck size={14} className="good inline-icon" />}</td>
              <td><Toggle on={x.status === 'Active'} label={`${x.name} listed`} onChange={v => { d.update('dealers', x.id, { status: v ? 'Active' : 'Inactive' }); toast(`${x.name} ${v ? 'listed in' : 'removed from'} the app`); }} /></td>
              <td><div className="row-actions"><button aria-label="Edit dealer" onClick={() => setOpen(x.id)}><Pencil size={15} /></button></div></td>
            </tr>
          ))}
        </Table>
        {pager}
      </Card>
      {(adding || editing) && <RecordForm title={editing ? `Edit ${editing.name}` : 'Add dealer'} sub={editing ? undefined : 'Active dealers appear in the app’s Nearby Shops list, sorted by the electrician’s city.'}
        initial={editing || { status: 'Active', isAuthorized: true, hours: 'Mon–Sat, 9:00 AM – 8:00 PM' }}
        fields={[
          { key: 'name', label: 'Dealer / shop name', required: true, full: true },
          { key: 'city', label: 'City', type: 'select', options: [...new Set([...CITIES, ...(editing ? [editing.city] : [])])], required: true },
          { key: 'area', label: 'Area', required: true },
          { key: 'address', label: 'Address', required: true, full: true },
          { key: 'phone', label: 'Phone (Call Vendor button)', required: true, placeholder: '03XXXXXXXXX' },
          { key: 'hours', label: 'Opening hours', required: true },
          { key: 'isAuthorized', label: 'Show Authorized badge', type: 'toggle' },
          { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] },
        ]}
        onSave={r => save(r, editing)}
        onClose={() => { setAdding(false); setOpen(null); }} />}
    </>
  );
}
