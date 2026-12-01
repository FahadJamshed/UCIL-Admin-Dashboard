'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { Row, usePortal } from '@/components/portal-provider';
import { RecordForm } from '@/components/record-form';
import { Btn, Card, PageHead, SearchBox, Status, Table, Toolbar, matches, useOpenRedirect, useToast } from '@/components/ui';
import { fromInputDate, rs, toInputDate } from '@/lib/format';

export const MISSION_STATUSES = ['Active', 'Draft', 'Paused', 'Expired'];
// Mission categories and progress sources used by the app.
export const CATEGORIES = ['scan', 'streak', 'tool', 'referral'];
export const TRACKS = ['Verified scans (QR + scratch)', 'QR code scans', 'Scratch code scans', 'Daily scan streak', 'Saved quotation estimates', 'Credited referrals'];
export const ACTIONS = ['Scan', 'Quotation Builder', 'Refer & Earn', 'Wallet'];
const CATEGORY_LABEL: Record<string, string> = { scan: 'Scan', streak: 'Streak', tool: 'Tool', referral: 'Referral' };
export const categoryLabel = (c: string) => CATEGORY_LABEL[c] || c;

export default function Missions() {
  const d = usePortal();
  const router = useRouter();
  useOpenRedirect('/missions');
  const [status, setStatus] = useState('All'), [q, setQ] = useState('');
  const [creating, setCreating] = useState(false);
  const parts = (id: string) => d.missionParticipants.filter(p => p.missionId === id);
  const rows = d.missions.filter(m => (status === 'All' || m.status === status) && matches(m, q));

  return (
    <>
      <PageHead title="Missions" sub="Goals in the app’s Ranking → Missions tab. Electricians tap Claim in the app once the target is reached." actions={<Btn icon={Plus} onClick={() => setCreating(true)}>Create mission</Btn>} />
      <Card>
        <div className="chips">{['All', ...MISSION_STATUSES].map(s => <button key={s} className={status === s ? 'active' : ''} onClick={() => setStatus(s)}>{s} <span>{s === 'All' ? d.missions.length : d.missions.filter(x => x.status === s).length}</span></button>)}</div>
        <Toolbar><SearchBox value={q} onChange={setQ} placeholder="Search missions…" /></Toolbar>
        <Table headers={['Mission', 'Category', 'Target', 'Reward', 'Schedule', 'Joined', 'Claimed', 'Status']} empty="No missions match. Create one to get started.">
          {rows.map(x => {
            const p = parts(x.id), claimed = p.filter(y => y.status === 'Claimed').length, ready = p.filter(y => y.status === 'Completed').length;
            return (
              <tr key={x.id} className="clickable" onClick={() => router.push(`/missions/${x.id}`)}>
                <td><b>{x.title}</b><small className="subcell urdu" dir="rtl">{x.urduTitle}</small></td>
                <td><span className="tag">{categoryLabel(x.category)}</span></td>
                <td>{x.target}<small className="subcell">{x.tracks}</small></td>
                <td>{rs(x.cash)}<small className="subcell">+{x.xp} XP</small></td>
                <td>{x.start}<small className="subcell">to {x.end}</small></td><td>{p.length}</td>
                <td>{claimed}{ready > 0 && <small className="subcell">{ready} ready to claim</small>}</td>
                <td><Status>{x.status}</Status></td>
              </tr>
            );
          })}
        </Table>
      </Card>
      {creating && <MissionForm onClose={() => setCreating(false)} onCreated={id => router.push(`/missions/${id}`)} />}
    </>
  );
}

export function MissionForm({ m, onClose, onCreated }: { m?: Row; onClose: () => void; onCreated?: (id: string) => void }) {
  const d = usePortal(), toast = useToast();
  return (
    <RecordForm title={m ? 'Edit mission' : 'Create mission'} sub="Active missions appear in the app’s Missions tab and on Home."
      initial={m ? { ...m, start: toInputDate(m.start), end: toInputDate(m.end) } : { category: 'scan', tracks: TRACKS[0], action: 'Scan', target: 5, cash: 0, xp: 0, status: 'Draft' }}
      fields={[
        { key: 'title', label: 'Title (English)', required: true, full: true },
        { key: 'urduTitle', label: 'Title (Urdu)', required: true, full: true, dir: 'rtl' },
        { key: 'description', label: 'Description shown in app', required: true, full: true },
        { key: 'category', label: 'Category', type: 'select', options: CATEGORIES.map(c => ({ value: c, label: categoryLabel(c) })), required: true },
        { key: 'tracks', label: 'Progress counts', type: 'select', options: TRACKS, required: true },
        { key: 'target', label: 'Target count', type: 'number', required: true },
        { key: 'action', label: 'Mission button opens', type: 'select', options: ACTIONS, required: true },
        { key: 'cash', label: 'Cash reward (PKR)', type: 'number' },
        { key: 'xp', label: 'XP reward', type: 'number' },
        { key: 'start', label: 'Start date', type: 'date', required: true },
        { key: 'end', label: 'Deadline', type: 'date', required: true },
        { key: 'status', label: 'Status', type: 'select', options: MISSION_STATUSES },
      ]}
      validate={r => (r.end < r.start ? 'Deadline must be after the start date.' : r.target < 1 ? 'Target must be at least 1.' : null)}
      onSave={r => {
        const rec = { ...r, start: fromInputDate(r.start), end: fromInputDate(r.end) };
        if (m) d.update('missions', m.id, rec);
        else { const id = d.nextId('mis'); d.add('missions', { ...rec, id }); onCreated?.(id); }
        d.log(`${m ? 'Updated' : 'Created'} mission ${r.title}`); toast('Mission saved');
      }}
      onClose={onClose} />
  );
}
