'use client';
import { useMemo, useState } from 'react';
import { Download, Pencil, Plus, SlidersHorizontal } from 'lucide-react';
import { Row, usePortal } from '@/components/portal-provider';
import { RecordForm } from '@/components/record-form';
import { Btn, Card, FilterSelect, PageHead, PersonLink, SearchBox, Status, Table, Tabs, Toggle, Toolbar, matches, unique, usePaged, useTab, useToast } from '@/components/ui';
import { downloadCsv, num, nowStamp } from '@/lib/format';

const TABS = ['Leaderboard', 'Rank Levels', 'XP Rules', 'Badges', 'XP History'];

export default function Rewards() {
  const [tab, setTab] = useTab(TABS);
  return (
    <>
      <PageHead title="Rewards & Ranking" sub="XP earning rules, rank thresholds, badges and the electrician leaderboard." />
      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      {tab === 'Leaderboard' && <Leaderboard />}
      {tab === 'Rank Levels' && <RankLevels />}
      {tab === 'XP Rules' && <XpRules />}
      {tab === 'Badges' && <Badges />}
      {tab === 'XP History' && <XpHistory />}
    </>
  );
}

function Leaderboard() {
  const d = usePortal();
  const [city, setCity] = useState(''), [rank, setRank] = useState('');
  const rows = d.electricians.filter(e => e.verification === 'Verified' && e.status !== 'Blocked' && (!city || e.city === city) && (!rank || e.rank === rank)).sort((a, b) => b.xp - a.xp);
  const { shown, pager } = usePaged(rows, 10, [city, rank]);
  const scans = (id: string) => d.rewardScans.filter(s => s.electricianId === id && s.status === 'Credited').length;
  return (
    <Card>
      <Toolbar>
        <FilterSelect label="All cities" value={city} onChange={setCity} options={unique(d.electricians, 'city')} />
        <FilterSelect label="All ranks" value={rank} onChange={setRank} options={d.rankLevels.map(r => r.name)} />
        <span className="toolbar-spacer" /><small className="muted">Blocked accounts are excluded</small>
      </Toolbar>
      <Table headers={['#', 'Electrician', 'City', 'Rank', 'Credited scans', 'Total XP']}>
        {shown.map(e => {
          const pos = rows.indexOf(e) + 1;
          return (
            <tr key={e.id}>
              <td><span className={`position${pos <= 3 ? ' top' : ''}`}>{pos}</span></td>
              <td><PersonLink id={e.id} name={e.name} sub={e.id} /></td><td>{e.city}</td><td><span className="rank-pill">{e.rank}</span></td>
              <td>{scans(e.id)}</td><td><b>{num(e.xp)}</b></td>
            </tr>
          );
        })}
      </Table>
      {pager}
    </Card>
  );
}

function RankLevels() {
  const d = usePortal(), toast = useToast();
  const [edit, setEdit] = useState<Row | 'new' | null>(null);
  const levels = [...d.rankLevels].sort((a, b) => a.minXp - b.minXp);
  const members = (name: string) => d.electricians.filter(e => e.rank === name).length;
  return (
    <Card action={<Btn small icon={Plus} onClick={() => setEdit('new')}>Add rank</Btn>} title="Rank levels">
      <Table headers={['Rank', 'Minimum XP', 'Perks', 'Members', 'Status', '']}>
        {levels.map(r => (
          <tr key={r.id}>
            <td><span className="rank-pill">{r.name}</span></td><td>{num(r.minXp)} XP</td><td className="wrap">{r.perks}</td><td>{members(r.name)}</td><td><Status>{r.status}</Status></td>
            <td><div className="row-actions"><button aria-label="Edit rank" onClick={() => setEdit(r)}><Pencil size={15} /></button></div></td>
          </tr>
        ))}
      </Table>
      {edit && <RecordForm title={edit === 'new' ? 'Add rank level' : `Edit ${edit.name}`} initial={edit === 'new' ? { status: 'Active' } : edit}
        fields={[{ key: 'name', label: 'Rank name', required: true }, { key: 'minXp', label: 'Minimum XP', type: 'number', required: true }, { key: 'perks', label: 'Perks shown in app', full: true }, { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] }]}
        validate={r => d.rankLevels.some(x => x.id !== r.id && Number(x.minXp) === r.minXp) ? 'Another rank already starts at this XP.' : null}
        onSave={r => { if (edit === 'new') d.add('rankLevels', { ...r, id: d.nextId('RK') }); else d.update('rankLevels', r.id, r); d.log(`Saved rank ${r.name}`); toast('Rank saved'); }}
        onClose={() => setEdit(null)} />}
    </Card>
  );
}

function XpRules() {
  const d = usePortal(), toast = useToast();
  const [edit, setEdit] = useState<Row | 'new' | null>(null);
  return (
    <Card title="XP earning rules" action={<Btn small icon={Plus} onClick={() => setEdit('new')}>Add rule</Btn>}>
      <Table headers={['Activity', 'XP awarded', 'Limit', 'Enabled', '']}>
        {d.xpRules.map(r => (
          <tr key={r.id}>
            <td><b>{r.activity}</b></td><td>+{r.xp} XP</td><td>{r.limit}</td>
            <td><Toggle on={r.status === 'Active'} label={`Enable ${r.activity}`} onChange={on => { d.update('xpRules', r.id, { status: on ? 'Active' : 'Inactive' }); toast(`${r.activity} ${on ? 'enabled' : 'disabled'}`); }} /></td>
            <td><div className="row-actions"><button aria-label="Edit rule" onClick={() => setEdit(r)}><Pencil size={15} /></button></div></td>
          </tr>
        ))}
      </Table>
      {edit && <RecordForm title={edit === 'new' ? 'Add XP rule' : 'Edit XP rule'} initial={edit === 'new' ? { status: 'Active' } : edit}
        fields={[{ key: 'activity', label: 'Activity', required: true, full: true }, { key: 'xp', label: 'XP awarded', type: 'number', required: true }, { key: 'limit', label: 'Limit', placeholder: 'e.g. 20 per day' }]}
        onSave={r => { if (edit === 'new') d.add('xpRules', { ...r, id: d.nextId('XR') }); else d.update('xpRules', r.id, r); d.log(`Saved XP rule ${r.activity}`); toast('XP rule saved'); }}
        onClose={() => setEdit(null)} />}
    </Card>
  );
}

function Badges() {
  const d = usePortal(), toast = useToast();
  const [edit, setEdit] = useState<Row | 'new' | null>(null);
  return (
    <Card title="Badges" action={<Btn small icon={Plus} onClick={() => setEdit('new')}>Add badge</Btn>}>
      <div className="badge-grid">
        {d.badges.map(b => (
          <div key={b.id} className={`badge-card${b.status !== 'Active' ? ' off' : ''}`}>
            <span className="badge-icon">{b.icon}</span>
            <div><b>{b.name}</b><small>{b.criteria}</small><small className="muted">{num(b.holders)} holders</small></div>
            <div className="badge-actions"><Toggle on={b.status === 'Active'} label={`Enable ${b.name}`} onChange={on => { d.update('badges', b.id, { status: on ? 'Active' : 'Inactive' }); toast(`${b.name} ${on ? 'enabled' : 'disabled'}`); }} /><button className="icon-btn" aria-label="Edit badge" onClick={() => setEdit(b)}><Pencil size={14} /></button></div>
          </div>
        ))}
      </div>
      {edit && <RecordForm title={edit === 'new' ? 'Add badge' : `Edit ${edit.name}`} initial={edit === 'new' ? { icon: '★', status: 'Active', holders: 0 } : edit}
        fields={[{ key: 'name', label: 'Badge name', required: true }, { key: 'icon', label: 'Icon (emoji / symbol)', required: true }, { key: 'criteria', label: 'Unlock criteria', required: true, full: true }]}
        onSave={r => { if (edit === 'new') d.add('badges', { ...r, id: d.nextId('B') }); else d.update('badges', r.id, r); d.log(`Saved badge ${r.name}`); toast('Badge saved'); }}
        onClose={() => setEdit(null)} />}
    </Card>
  );
}

function XpHistory() {
  const d = usePortal(), toast = useToast();
  const [q, setQ] = useState(''), [activity, setActivity] = useState(''), [adjust, setAdjust] = useState(false);
  const rows = useMemo(() => d.xpHistory.filter(x => (!activity || x.activity === activity) && matches({ ...x, name: d.person(x.electricianId)?.name }, q)), [d, q, activity]);
  const { shown, pager } = usePaged(rows, 12, [q, activity]);
  const rankFor = (xp: number) => [...d.rankLevels].filter(r => r.status === 'Active' && r.minXp <= xp).sort((a, b) => b.minXp - a.minXp)[0]?.name;
  return (
    <Card>
      <Toolbar>
        <SearchBox value={q} onChange={setQ} placeholder="Search electrician or reference…" />
        <FilterSelect label="All activities" value={activity} onChange={setActivity} options={unique(d.xpHistory, 'activity')} />
        <span className="toolbar-spacer" />
        <Btn variant="secondary" icon={Download} onClick={() => downloadCsv('xp-history.csv', ['ID', 'Date', 'Electrician', 'Activity', 'Reference', 'XP'], rows.map(x => [x.id, x.date, x.electricianId, x.activity, x.reference, x.xp]))}>Export</Btn>
        <Btn variant="secondary" icon={SlidersHorizontal} onClick={() => setAdjust(true)}>Adjust XP</Btn>
      </Toolbar>
      <Table headers={['Date', 'Electrician', 'Activity', 'Reference', 'XP']}>
        {shown.map(x => (
          <tr key={x.id}>
            <td>{x.date}</td><td>{d.person(x.electricianId)?.name || x.electricianId}</td><td>{x.activity}{x.note && <small className="subcell">{x.note}</small>}</td>
            <td className="mono">{x.reference}</td><td className={x.xp < 0 ? 'negative' : 'positive-amount'}>{x.xp > 0 ? '+' : ''}{x.xp}</td>
          </tr>
        ))}
      </Table>
      {pager}
      {adjust && <RecordForm title="Manual XP adjustment" sub="Use a negative value to deduct XP. Rank is recalculated automatically." saveLabel="Apply"
        initial={{ electricianId: '', xp: '', note: '' }}
        fields={[{ key: 'electricianId', label: 'Electrician', type: 'select', required: true, full: true, options: d.electricians.map(e => ({ value: e.id, label: `${e.name} — ${e.id} (${num(e.xp)} XP)` })) }, { key: 'xp', label: 'XP change', required: true, placeholder: 'e.g. 100 or -50' }, { key: 'note', label: 'Reason', required: true, full: true, type: 'textarea' }]}
        validate={r => { const v = Number(r.xp); const e = d.person(r.electricianId); if (!v || isNaN(v)) return 'Enter a non-zero XP value.'; if (e && e.xp + v < 0) return 'XP cannot go below zero.'; return null; }}
        onSave={r => {
          const e = d.person(r.electricianId)!; const v = Number(r.xp); const xp = e.xp + v;
          d.update('electricians', e.id, { xp, rank: rankFor(xp) || e.rank });
          d.add('xpHistory', { id: d.nextId('XP'), electricianId: e.id, activity: 'Manual adjustment', xp: v, date: nowStamp(), reference: 'ADMIN', note: r.note });
          d.log(`XP adjusted ${v > 0 ? '+' : ''}${v} for ${e.name}`); toast('XP adjusted');
        }}
        onClose={() => setAdjust(false)} />}
    </Card>
  );
}
