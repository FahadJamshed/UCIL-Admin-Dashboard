'use client';
import { useMemo, useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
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
    if (existing) d.update('dealers', existing.id, r); else d.add('dealers', { ...r, id: `D-${String(d.dealers.length + 1).padStart(2, '0')}` });
    d.log(`${existing ? 'Updated' : 'Added'} dealer ${r.name}`); toast('Dealer saved');
  };

  return (
    <>
      <PageHead title="Dealers / Stores" sub="Authorized UCIL dealers listed in the app’s store finder." actions={<Btn icon={Plus} onClick={() => setAdding(true)}>Add dealer</Btn>} />
      <Card>
        <Toolbar>
          <SearchBox value={q} onChange={setQ} placeholder="Search dealer, contact, area…" />
          <FilterSelect label="All cities" value={city} onChange={setCity} options={unique(d.dealers, 'city')} />
          <FilterSelect label="All statuses" value={status} onChange={setStatus} options={['Active', 'Inactive']} />
        </Toolbar>
        <Table headers={['Dealer', 'Contact', 'Phone', 'City', 'Area', 'Active', '']}>
          {shown.map(x => (
            <tr key={x.id}>
              <td><b>{x.name}</b><small className="subcell">{x.address}</small></td><td>{x.contact}</td><td>{x.phone}</td><td>{x.city}</td><td>{x.area}</td>
              <td><Toggle on={x.status === 'Active'} label={`${x.name} active`} onChange={v => { d.update('dealers', x.id, { status: v ? 'Active' : 'Inactive' }); toast(`${x.name} ${v ? 'activated' : 'deactivated'}`); }} /></td>
              <td><div className="row-actions"><button aria-label="Edit dealer" onClick={() => setOpen(x.id)}><Pencil size={15} /></button></div></td>
            </tr>
          ))}
        </Table>
        {pager}
      </Card>
      {(adding || editing) && <RecordForm title={editing ? `Edit ${editing.name}` : 'Add dealer'} sub={editing ? undefined : 'Active dealers appear in the app store finder.'}
        initial={editing || { status: 'Active' }}
        fields={[
          { key: 'name', label: 'Dealer / store name', required: true, full: true },
          { key: 'contact', label: 'Contact person', required: true },
          { key: 'phone', label: 'Phone', required: true },
          { key: 'city', label: 'City', required: true },
          { key: 'area', label: 'Area', required: true },
          { key: 'address', label: 'Address', full: true },
          { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] },
        ]}
        onSave={r => save(r, editing)}
        onClose={() => { setAdding(false); setOpen(null); }} />}
    </>
  );
}
