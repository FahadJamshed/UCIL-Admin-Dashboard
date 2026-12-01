'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bike, Megaphone, Pencil, Plus } from 'lucide-react';
import { Thumb } from '@/components/image-field';
import { Row, usePortal } from '@/components/portal-provider';
import { RecordForm } from '@/components/record-form';
import { Btn, Card, LinkBtn, PageHead, SearchBox, Status, Table, Toggle, Toolbar, matches, useOpenRedirect, useToast } from '@/components/ui';
import { fromInputDate, num, toInputDate } from '@/lib/format';

export const STATUSES = ['Active', 'Scheduled', 'Draft', 'Completed'];
export const TYPES = ['Lucky draw', 'Reward multiplier', 'Leaderboard draw'];

export default function Campaigns() {
  const d = usePortal(), toast = useToast();
  const router = useRouter();
  useOpenRedirect('/campaigns');
  const [status, setStatus] = useState('All'), [q, setQ] = useState('');
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);
  const rows = d.campaigns.filter(c => (status === 'All' || c.status === status) && matches(c, q));
  const draw = d.campaigns.find(c => c.type === 'Lucky draw' && c.status === 'Active');

  return (
    <>
      <PageHead title="Campaigns" sub="Promotions shown in the app’s Home carousel and Ranking → Campaign tab, with prize tiers, draws and published winners." actions={<Btn icon={Plus} onClick={() => setCreating(true)}>Create campaign</Btn>} />
      {draw && (
        <Card className="ride-card">
          {draw.image
            ? <Thumb src={draw.image} icon={Bike} wide size="lg" alt={draw.titleEn} />
            : <span className="ride-icon"><Bike size={22} /></span>}
          <div><small className="eyebrow">LUCKY DRAW · ACTIVE</small><h2>{draw.titleEn}</h2><p>{draw.periodEn} · {draw.start} – {draw.end} · {draw.prizeTiers.reduce((n: number, t: Row) => n + Number(t.quantity || 0), 0)} prizes across {draw.prizeTiers.length} tiers</p></div>
          <div className="ride-metrics"><div><b>{num(draw.participants)}</b><small>Participants</small></div><div><b>{draw.winners.length}</b><small>Winners selected</small></div></div>
          <LinkBtn variant="secondary" href={`/campaigns/${draw.id}`}>Manage</LinkBtn>
        </Card>
      )}
      <Card>
        <div className="chips">{['All', ...STATUSES].map(s => <button key={s} className={status === s ? 'active' : ''} onClick={() => setStatus(s)}>{s === 'Completed' ? 'History' : s} <span>{s === 'All' ? d.campaigns.length : d.campaigns.filter(x => x.status === s).length}</span></button>)}</div>
        <Toolbar><SearchBox value={q} onChange={setQ} placeholder="Search campaigns…" /></Toolbar>
        <Table headers={['Campaign', 'Type', 'Period', 'Participants', 'Prize tiers', 'Winners', 'On app home', 'Status', '']} empty="No campaigns in this view.">
          {rows.map(x => (
            <tr key={x.id} className="clickable" onClick={() => router.push(`/campaigns/${x.id}`)}>
              <td><div className="thumb-cell"><Thumb src={x.image} icon={Megaphone} wide alt={x.titleEn} /><span><b>{x.titleEn}</b><small className="subcell urdu" dir="rtl">{x.titleUr}</small></span></div></td>
              <td><span className="tag">{x.type}</span>{x.type === 'Reward multiplier' && <small className="subcell">{x.multiplier}x on {x.multiplierCategory || 'all products'}</small>}</td>
              <td>{x.periodEn}<small className="subcell">{x.start} – {x.end}</small></td><td>{num(x.participants)}</td><td>{x.prizeTiers.length}</td><td>{x.winners.length}</td>
              <td onClick={e => e.stopPropagation()}><Toggle on={!!x.showOnHome} label={`Show ${x.titleEn} on app home`} onChange={v => { d.update('campaigns', x.id, { showOnHome: v }); toast(v ? 'Shown in the app home carousel' : 'Removed from the app home carousel'); }} /></td>
              <td><Status>{x.status}</Status></td>
              <td><div className="row-actions" onClick={e => e.stopPropagation()}><button title="Edit campaign" aria-label={`Edit ${x.titleEn}`} onClick={() => setEditing(x)}><Pencil size={15} /></button></div></td>
            </tr>
          ))}
        </Table>
      </Card>
      {creating && <CampaignForm onClose={() => setCreating(false)} onCreated={id => router.push(`/campaigns/${id}`)} />}
      {editing && <CampaignForm c={editing} onClose={() => setEditing(null)} />}
    </>
  );
}

export function CampaignForm({ c, onClose, onCreated }: { c?: Row; onClose: () => void; onCreated?: (id: string) => void }) {
  const d = usePortal(), toast = useToast();
  return (
    <RecordForm title={c ? 'Edit campaign' : 'Create campaign'} sub="Full English / Urdu app copy, prize tiers and winners are managed on the campaign page after saving."
      initial={c ? { ...c, start: toInputDate(c.start), end: toInputDate(c.end) } : { image: '', type: 'Lucky draw', status: 'Draft', multiplier: 1, showOnHome: false }}
      fields={[
        { key: 'image', label: 'Campaign banner image', type: 'image', shape: 'wide', hint: 'Shown in the app home carousel and campaign spotlight. Wide image, 1200 × 600 (2:1) recommended.' },
        { key: 'titleEn', label: 'Title (English)', required: true, full: true },
        { key: 'titleUr', label: 'Title (Urdu)', required: true, full: true, dir: 'rtl' },
        { key: 'type', label: 'Type', type: 'select', options: TYPES, required: true },
        { key: 'status', label: 'Status', type: 'select', options: STATUSES },
        { key: 'start', label: 'Start date', type: 'date', required: true },
        { key: 'end', label: 'End date', type: 'date', required: true },
        { key: 'multiplier', label: 'Reward multiplier', type: 'number', hint: 'Reward multiplier campaigns only, e.g. 2 for double rewards' },
        { key: 'multiplierCategory', label: 'Multiplier applies to', type: 'select', options: d.categories.map(x => x.name), hint: 'Leave empty for all products' },
        { key: 'showOnHome', label: 'Show in app home carousel', type: 'toggle' },
      ]}
      validate={r => (r.end < r.start ? 'End date must be after the start date.' : r.type === 'Reward multiplier' && Number(r.multiplier) < 1 ? 'Multiplier must be at least 1.' : null)}
      onSave={r => {
        const rec = { ...r, start: fromInputDate(r.start), end: fromInputDate(r.end), multiplier: Number(r.multiplier) || 1 };
        if (c) d.update('campaigns', c.id, rec);
        else {
          const id = d.nextId('camp');
          d.add('campaigns', { badgeEn: '', badgeUr: '', subtitleEn: '', subtitleUr: '', descriptionEn: '', descriptionUr: '', highlightEn: '', highlightUr: '', periodEn: '', periodUr: '', ctaEn: 'Verify Coil', ctaUr: 'کوائل ویریفائی کریں', ...rec, id, participants: 0, prizeTiers: [], winners: [] });
          onCreated?.(id);
        }
        d.log(`${c ? 'Updated' : 'Created'} campaign ${r.titleEn}`); toast('Campaign saved');
      }}
      onClose={onClose} />
  );
}
