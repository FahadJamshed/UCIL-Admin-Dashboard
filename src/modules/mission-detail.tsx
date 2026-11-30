'use client';
import { useState } from 'react';
import { Pause, Pencil, Play, Square } from 'lucide-react';
import { Row, usePortal } from '@/components/portal-provider';
import { ActionMenu, Btn, Card, DetailGrid, DetailHeader, Facts, FilterSelect, PersonLink, RecordNotFound, Status, Table, Tabs, Toolbar, useTab, useToast } from '@/components/ui';
import { num, rs } from '@/lib/format';
import { MissionForm } from './missions';

const TABS = ['Participants', 'Reward Configuration'];

export function MissionDetail({ id }: { id: string }) {
  const d = usePortal(), toast = useToast();
  const [tab, setTab] = useTab(TABS);
  const [editing, setEditing] = useState(false);
  const [filter, setFilter] = useState('');
  const m = d.missions.find(x => x.id === id);
  if (!m) return <RecordNotFound what="mission" back="/missions" backLabel="Back to Missions" />;

  const parts = d.missionParticipants.filter(p => p.missionId === m.id);
  const done = parts.filter(p => p.status === 'Completed').length;
  const pct = parts.length ? Math.round((done / parts.length) * 100) : 0;
  const shown = parts.filter(p => !filter || p.status === filter);
  const setStatus = (status: string) => { d.update('missions', m.id, { status }); d.log(`Mission ${m.title} → ${status}`); toast(`Mission ${status.toLowerCase()}`); };
  const credit = (p: Row) => {
    d.update('missionParticipants', p.id, { reward: 'Credited' });
    if (m.cash) d.postLedger({ electricianId: p.electricianId, type: 'Mission reward', amount: m.cash, reference: m.id, note: m.title });
    if (m.xp) d.postXp({ electricianId: p.electricianId, activity: 'Mission completed', xp: m.xp, reference: m.id });
    if (m.cash || m.xp) d.notify(p.electricianId, 'Payment', 'Mission reward credited', `${[m.cash ? rs(m.cash) : '', m.xp ? `${m.xp} XP` : ''].filter(Boolean).join(' and ')} added for completing “${m.title}”.`);
    d.log(`Mission reward credited to ${d.person(p.electricianId)?.name} for ${m.title}`, 'wallet');
    toast(`Reward credited to ${d.person(p.electricianId)?.name}`);
  };

  return (
    <>
      <DetailHeader back="/missions" backLabel="Back to Missions" title={m.title}
        badges={<><Status>{m.status}</Status><span className="tag">{m.type}</span><span className="mono">{m.id}</span></>}
        actions={<>
          {['Draft', 'Paused'].includes(m.status) && <Btn icon={Play} onClick={() => setStatus('Active')}>Activate</Btn>}
          <Btn variant="secondary" icon={Pencil} onClick={() => setEditing(true)}>Edit mission</Btn>
          <ActionMenu items={[
            { label: 'Pause mission', icon: Pause, onClick: () => setStatus('Paused'), hidden: m.status !== 'Active' },
            { label: 'End mission', icon: Square, onClick: () => setStatus('Completed'), hidden: !['Active', 'Paused'].includes(m.status) },
          ]} />
        </>} />

      <Facts items={[['Target', `${m.target} · ${m.type}`], ['Reward', `${rs(m.cash)} + ${num(m.xp)} XP`], ['Schedule', `${m.start} – ${m.end}`], ['Participants', parts.length], ['Completed', `${done} (${pct}%)`]]} />

      <Tabs tabs={TABS} active={tab} onChange={setTab} counts={{ Participants: parts.length }} />
      {tab === 'Participants' && (
        <Card>
          <Toolbar>
            <FilterSelect label="All participants" value={filter} onChange={setFilter} options={['In Progress', 'Completed']} />
            <span className="toolbar-spacer" />
            <div className="inline-progress"><span>Overall completion {pct}%</span><div className="progress"><i style={{ width: `${pct}%` }} /></div></div>
          </Toolbar>
          <Table headers={['Electrician', 'Joined', 'Progress', 'Status', 'Reward', '']} empty="Nobody has joined this mission yet.">
            {shown.map(p => {
              const e = d.person(p.electricianId), ppct = Math.min(100, Math.round((p.progress / (m.target || 1)) * 100));
              return (
                <tr key={p.id}>
                  <td><PersonLink id={p.electricianId} name={e?.name || p.electricianId} sub={e?.city} /></td>
                  <td>{p.joined}</td>
                  <td className="inv"><span>{p.progress} / {m.target}</span><div className="progress"><i style={{ width: `${ppct}%` }} /></div></td>
                  <td><Status>{p.status}</Status></td><td><Status>{p.reward}</Status></td>
                  <td>{p.status === 'Completed' && p.reward === 'Pending' && <div className="row-actions"><Btn small onClick={() => credit(p)}>Credit reward</Btn></div>}</td>
                </tr>
              );
            })}
          </Table>
        </Card>
      )}
      {tab === 'Reward Configuration' && (
        <Card title="Reward configuration" action={<Btn small variant="secondary" icon={Pencil} onClick={() => setEditing(true)}>Edit</Btn>}>
          <DetailGrid items={[['Mission type', m.type], ['Target count', m.target], ['Cash reward', rs(m.cash)], ['XP reward', `${num(m.xp)} XP`], ['Starts', m.start], ['Ends', m.end], ['Description shown in app', m.description]]} />
        </Card>
      )}
      {editing && <MissionForm m={m} onClose={() => setEditing(false)} />}
    </>
  );
}
