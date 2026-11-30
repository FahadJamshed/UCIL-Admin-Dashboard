'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { Row, usePortal } from '@/components/portal-provider';
import { RecordForm } from '@/components/record-form';
import { Btn, Card, PageHead, SearchBox, Status, Table, Toolbar, matches, useOpenRedirect, useToast } from '@/components/ui';
import { fromInputDate, rs, toInputDate } from '@/lib/format';

export const MISSION_STATUSES = ['Active', 'Draft', 'Paused', 'Completed'];
const TYPES = ['Scan', 'Coil verification', 'Referral', 'Profile'];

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
      <PageHead title="Missions" sub="Goals electricians complete in the app for cash and XP rewards." actions={<Btn icon={Plus} onClick={() => setCreating(true)}>Create mission</Btn>} />
      <Card>
        <div className="chips">{['All', ...MISSION_STATUSES].map(s => <button key={s} className={status === s ? 'active' : ''} onClick={() => setStatus(s)}>{s} <span>{s === 'All' ? d.missions.length : d.missions.filter(x => x.status === s).length}</span></button>)}</div>
        <Toolbar><SearchBox value={q} onChange={setQ} placeholder="Search missions…" /></Toolbar>
        <Table headers={['Mission', 'Type', 'Target', 'Reward', 'Schedule', 'Participants', 'Completion', 'Status']} empty="No missions match. Create one to get started.">
          {rows.map(x => {
            const p = parts(x.id), done = p.filter(y => y.status === 'Completed').length, pct = p.length ? Math.round((done / p.length) * 100) : 0;
            return (
              <tr key={x.id} className="clickable" onClick={() => router.push(`/missions/${x.id}`)}>
                <td><b>{x.title}</b><small className="subcell">{x.description}</small></td>
                <td>{x.type}</td><td>{x.target}</td><td>{rs(x.cash)}<small className="subcell">+{x.xp} XP</small></td>
                <td>{x.start}<small className="subcell">to {x.end}</small></td><td>{p.length}</td>
                <td className="inv"><span>{done} done · {pct}%</span><div className="progress"><i style={{ width: `${pct}%` }} /></div></td>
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
    <RecordForm title={m ? 'Edit mission' : 'Create mission'} sub="Missions appear in the app’s Missions tab while active."
      initial={m ? { ...m, start: toInputDate(m.start), end: toInputDate(m.end) } : { type: 'Scan', target: 10, cash: 0, xp: 0, status: 'Draft' }}
      fields={[
        { key: 'title', label: 'Mission title', required: true, full: true },
        { key: 'description', label: 'Description shown in app', required: true, full: true },
        { key: 'type', label: 'Mission type', type: 'select', options: TYPES, required: true },
        { key: 'target', label: 'Target count', type: 'number', required: true },
        { key: 'cash', label: 'Cash reward (Rs.)', type: 'number' },
        { key: 'xp', label: 'XP reward', type: 'number' },
        { key: 'start', label: 'Start date', type: 'date', required: true },
        { key: 'end', label: 'End date', type: 'date', required: true },
        { key: 'status', label: 'Status', type: 'select', options: MISSION_STATUSES },
      ]}
      validate={r => (r.end < r.start ? 'End date must be after the start date.' : r.target < 1 ? 'Target must be at least 1.' : null)}
      onSave={r => {
        const rec = { ...r, start: fromInputDate(r.start), end: fromInputDate(r.end) };
        if (m) d.update('missions', m.id, rec);
        else { const id = `M-${205 + d.missions.length}`; d.add('missions', { ...rec, id }); onCreated?.(id); }
        d.log(`${m ? 'Updated' : 'Created'} mission ${r.title}`); toast('Mission saved');
      }}
      onClose={onClose} />
  );
}
