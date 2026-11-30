'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bike, Plus } from 'lucide-react';
import { Row, usePortal } from '@/components/portal-provider';
import { RecordForm } from '@/components/record-form';
import { Btn, Card, LinkBtn, PageHead, SearchBox, Status, Table, Toolbar, matches, useOpenRedirect, useToast } from '@/components/ui';
import { fromInputDate, num, toInputDate } from '@/lib/format';

export const STATUSES = ['Active', 'Scheduled', 'Draft', 'Completed'];

export default function Campaigns() {
  const d = usePortal();
  const router = useRouter();
  useOpenRedirect('/campaigns');
  const [status, setStatus] = useState('All'), [q, setQ] = useState('');
  const [creating, setCreating] = useState(false);
  const rows = d.campaigns.filter(c => (status === 'All' || c.status === status) && matches(c, q));
  const ride = d.campaigns.find(c => c.type === 'Ride to Win' && c.status === 'Active');

  return (
    <>
      <PageHead title="Campaigns" sub="Time-bound promotions, Ride to Win lucky draws, prize tiers, winners and in-app banners." actions={<Btn icon={Plus} onClick={() => setCreating(true)}>Create campaign</Btn>} />
      {ride && (
        <Card className="ride-card">
          <span className="ride-icon"><Bike size={22} /></span>
          <div><small className="eyebrow">RIDE TO WIN · ACTIVE</small><h2>{ride.title}</h2><p>{ride.start} – {ride.end} · {ride.prizeTiers.reduce((n: number, t: Row) => n + Number(t.winners), 0)} prizes across {ride.prizeTiers.length} tiers</p></div>
          <div className="ride-metrics"><div><b>{num(ride.participants)}</b><small>Participants</small></div><div><b>{ride.winners.length}</b><small>Winners selected</small></div></div>
          <LinkBtn variant="secondary" href={`/campaigns/${ride.id}`}>Manage</LinkBtn>
        </Card>
      )}
      <Card>
        <div className="chips">{['All', ...STATUSES].map(s => <button key={s} className={status === s ? 'active' : ''} onClick={() => setStatus(s)}>{s === 'Completed' ? 'History' : s} <span>{s === 'All' ? d.campaigns.length : d.campaigns.filter(x => x.status === s).length}</span></button>)}</div>
        <Toolbar><SearchBox value={q} onChange={setQ} placeholder="Search campaigns…" /></Toolbar>
        <Table headers={['Campaign', 'Type', 'Dates', 'Participants', 'Prize tiers', 'Winners', 'Banner', 'Status']} empty="No campaigns in this view.">
          {rows.map(x => (
            <tr key={x.id} className="clickable" onClick={() => router.push(`/campaigns/${x.id}`)}>
              <td><b>{x.title}</b><small className="subcell mono">{x.id}</small></td><td><span className="tag">{x.type}</span></td>
              <td>{x.start}<small className="subcell">to {x.end}</small></td><td>{num(x.participants)}</td><td>{x.prizeTiers.length}</td><td>{x.winners.length}</td>
              <td>{x.banner?.active ? <Status>Active</Status> : <span className="muted">Off</span>}</td><td><Status>{x.status}</Status></td>
            </tr>
          ))}
        </Table>
      </Card>
      {creating && <CampaignForm onClose={() => setCreating(false)} onCreated={id => router.push(`/campaigns/${id}`)} />}
    </>
  );
}

export function CampaignForm({ c, onClose, onCreated }: { c?: Row; onClose: () => void; onCreated?: (id: string) => void }) {
  const d = usePortal(), toast = useToast();
  return (
    <RecordForm title={c ? 'Edit campaign' : 'Create campaign'} sub="Prize tiers, winners and the banner are managed on the campaign page after saving."
      initial={c ? { ...c, start: toInputDate(c.start), end: toInputDate(c.end) } : { type: 'Seasonal', status: 'Draft' }}
      fields={[
        { key: 'title', label: 'Campaign title', required: true, full: true },
        { key: 'type', label: 'Type', type: 'select', options: ['Seasonal', 'Ride to Win', 'Product promotion'], required: true },
        { key: 'status', label: 'Status', type: 'select', options: STATUSES },
        { key: 'start', label: 'Start date', type: 'date', required: true },
        { key: 'end', label: 'End date', type: 'date', required: true },
        { key: 'description', label: 'Description / rules shown in app', type: 'textarea', required: true },
      ]}
      validate={r => (r.end < r.start ? 'End date must be after the start date.' : null)}
      onSave={r => {
        const rec = { ...r, start: fromInputDate(r.start), end: fromInputDate(r.end) };
        if (c) d.update('campaigns', c.id, rec);
        else { const id = `C-${304 + d.campaigns.length}`; d.add('campaigns', { ...rec, id, participants: 0, prizeTiers: [], winners: [], banner: { headline: r.title, subline: '', active: false } }); onCreated?.(id); }
        d.log(`${c ? 'Updated' : 'Created'} campaign ${r.title}`); toast('Campaign saved');
      }}
      onClose={onClose} />
  );
}

