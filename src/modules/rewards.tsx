'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Award, Download, Eye, EyeOff, Info, Pencil, Plus, SlidersHorizontal } from 'lucide-react';
import { Row, Store, usePortal } from '@/components/portal-provider';
import { RecordForm } from '@/components/record-form';
import { Btn, Card, FilterSelect, PageHead, PersonLink, SearchBox, Status, Table, Tabs, Toggle, Toolbar, matches, unique, usePaged, useTab, useToast } from '@/components/ui';
import { downloadCsv, num, rs } from '@/lib/format';

const TABS = ['Leaderboard', 'Rank Levels', 'Badges', 'XP Sources', 'XP History'];

export const BADGE_METRICS: Record<string, string> = {
  verifiedScans: 'Verified scans',
  lifetime: 'Lifetime earnings (PKR)',
  xp: 'Total XP',
  creditedReferrals: 'Credited referrals',
};

/** Value of a badge metric for one electrician (mirrors the app's badge progress calculation). */
export function badgeValue(d: Store, e: Row, metric: string) {
  if (metric === 'creditedReferrals') return d.referrals.filter(r => r.referrerId === e.id && r.status === 'Rewarded').length;
  return Number(e[metric] || 0);
}

export default function Rewards() {
  const [tab, setTab] = useTab(TABS);
  return (
    <>
      <PageHead title="Rewards & Ranking" sub="Rank tiers, badges, XP and the leaderboard shown in the app’s Ranking tab." />
      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      {tab === 'Leaderboard' && <Leaderboard />}
      {tab === 'Rank Levels' && <RankLevels />}
      {tab === 'Badges' && <Badges />}
      {tab === 'XP Sources' && <XpSources />}
      {tab === 'XP History' && <XpHistory />}
    </>
  );
}

function Leaderboard() {
  const d = usePortal(), toast = useToast();
  const [city, setCity] = useState(''), [showHidden, setShowHidden] = useState(false);
  const all = d.electricians.filter(e => e.status !== 'Blocked' && (!city || e.city === city)).sort((a, b) => b.xp - a.xp);
  const publicRows = all.filter(e => !e.leaderboardHidden);
  const rows = showHidden ? all : publicRows;
  const { shown, pager } = usePaged(rows, 10, [city, showHidden]);
  const toggleHidden = (e: Row) => {
    d.update('electricians', e.id, { leaderboardHidden: !e.leaderboardHidden });
    d.log(`${e.name} ${e.leaderboardHidden ? 'shown on' : 'hidden from'} the public leaderboard`, 'user');
    toast(e.leaderboardHidden ? `${e.name} shown on leaderboard` : `${e.name} hidden from leaderboard`);
  };
  return (
    <Card>
      <Toolbar>
        <FilterSelect label="Pakistan (all cities)" value={city} onChange={setCity} options={unique(d.electricians, 'city')} />
        <label className="check"><input type="checkbox" checked={showHidden} onChange={e => setShowHidden(e.target.checked)} /> Show hidden electricians</label>
        <span className="toolbar-spacer" /><small className="muted">The app shows national and city boards. Blocked accounts never appear.</small>
      </Toolbar>
      <Table headers={['#', 'Electrician', 'City', 'Rank', 'Verified coils', 'Total XP', 'On app board', '']}>
        {shown.map(e => {
          const pos = publicRows.indexOf(e) + 1;
          return (
            <tr key={e.id} className={e.leaderboardHidden ? 'row-muted' : ''}>
              <td>{pos ? <span className={`position${pos <= 3 ? ' top' : ''}`}>{pos}</span> : <span className="muted">—</span>}</td>
              <td><PersonLink id={e.id} name={e.name} sub={e.id} /></td><td>{e.city}</td><td><span className="rank-pill">{e.rank}</span></td>
              <td>{num(e.verifiedScans)}</td><td><b>{num(e.xp)}</b></td>
              <td><Status>{e.leaderboardHidden ? 'Hidden' : 'Visible'}</Status></td>
              <td><div className="row-actions"><button title={e.leaderboardHidden ? 'Show on leaderboard' : 'Hide from leaderboard'} aria-label="Toggle leaderboard visibility" onClick={() => toggleHidden(e)}>{e.leaderboardHidden ? <Eye size={15} /> : <EyeOff size={15} />}</button></div></td>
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
    <Card action={<Btn small icon={Plus} onClick={() => setEdit('new')}>Add rank</Btn>} title="Rank tiers">
      <p className="card-note">Rank is derived from total XP. Changing a threshold recalculates every electrician’s rank.</p>
      <Table headers={['Level', 'Rank', 'Urdu name', 'XP range', 'Perks shown in app', 'Members', 'Status', '']}>
        {levels.map((r, i) => (
          <tr key={r.id}>
            <td>{i + 1}</td><td><span className="rank-pill">{r.name}</span></td><td dir="rtl" className="urdu">{r.urduName}</td>
            <td>{num(r.minXp)}{levels[i + 1] ? ` – ${num(levels[i + 1].minXp - 1)}` : '+'} XP</td>
            <td className="wrap">{r.perks}</td><td>{members(r.name)}</td><td><Status>{r.status}</Status></td>
            <td><div className="row-actions"><button aria-label="Edit rank" onClick={() => setEdit(r)}><Pencil size={15} /></button></div></td>
          </tr>
        ))}
      </Table>
      {edit && <RecordForm title={edit === 'new' ? 'Add rank tier' : `Edit ${edit.name}`} initial={edit === 'new' ? { status: 'Active' } : edit}
        fields={[
          { key: 'name', label: 'Rank name (English)', required: true },
          { key: 'urduName', label: 'Rank name (Urdu)', required: true, dir: 'rtl' },
          { key: 'minXp', label: 'Minimum XP', type: 'number', required: true },
          { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] },
          { key: 'perks', label: 'Perks shown in app', full: true },
        ]}
        validate={r => d.rankLevels.some(x => x.id !== r.id && Number(x.minXp) === r.minXp) ? 'Another rank already starts at this XP.' : null}
        onSave={r => {
          if (edit === 'new') d.add('rankLevels', { ...r, id: d.nextId('RK') });
          else {
            d.update('rankLevels', r.id, r);
            if (edit.name !== r.name) d.electricians.filter(e => e.rank === edit.name).forEach(e => d.update('electricians', e.id, { rank: r.name }));
          }
          d.recalcRanks(); d.log(`Saved rank ${r.name}`); toast('Rank saved, electrician ranks updated');
        }}
        onClose={() => setEdit(null)} />}
    </Card>
  );
}

function Badges() {
  const d = usePortal(), toast = useToast();
  const [edit, setEdit] = useState<Row | 'new' | null>(null);
  const holders = (b: Row) => d.electricians.filter(e => badgeValue(d, e, b.metric) >= Number(b.target)).length;
  return (
    <Card title="Badges" action={<Btn small icon={Plus} onClick={() => setEdit('new')}>Add badge</Btn>}>
      <p className="card-note">Badges unlock automatically in the app when the electrician reaches the target. Holder counts are calculated from current data.</p>
      <div className="badge-grid">
        {d.badges.map(b => {
          const n = holders(b);
          return (
            <div key={b.id} className={`badge-card${b.status !== 'Active' ? ' off' : ''}`}>
              <span className={`badge-icon medal ${String(b.category).toLowerCase()}`}><Award size={18} /></span>
              <div>
                <b>{b.name}</b><small dir="rtl" className="urdu">{b.urduName}</small>
                <small>{b.description}</small>
                <small className="muted">{BADGE_METRICS[b.metric] || b.metric} ≥ {b.metric === 'lifetime' ? rs(b.target) : num(b.target)} · {n} holder{n === 1 ? '' : 's'}</small>
              </div>
              <div className="badge-actions"><Toggle on={b.status === 'Active'} label={`Enable ${b.name}`} onChange={on => { d.update('badges', b.id, { status: on ? 'Active' : 'Inactive' }); toast(`${b.name} ${on ? 'enabled' : 'disabled'}`); }} /><button className="icon-btn" aria-label="Edit badge" onClick={() => setEdit(b)}><Pencil size={14} /></button></div>
            </div>
          );
        })}
      </div>
      {edit && <RecordForm title={edit === 'new' ? 'Add badge' : `Edit ${edit.name}`} initial={edit === 'new' ? { status: 'Active', category: 'Scan', metric: 'verifiedScans', target: 1 } : edit}
        fields={[
          { key: 'name', label: 'Badge name (English)', required: true },
          { key: 'urduName', label: 'Badge name (Urdu)', required: true, dir: 'rtl' },
          { key: 'category', label: 'Category', type: 'select', options: ['Scan', 'Earnings', 'Community', 'Elite', 'Safety'], required: true },
          { key: 'metric', label: 'Unlocks on', type: 'select', required: true, options: Object.entries(BADGE_METRICS).map(([value, label]) => ({ value, label })) },
          { key: 'target', label: 'Target', type: 'number', required: true },
          { key: 'description', label: 'Description shown in app', required: true, full: true },
        ]}
        validate={r => (Number(r.target) < 1 ? 'Target must be at least 1.' : null)}
        onSave={r => { if (edit === 'new') d.add('badges', { ...r, id: d.nextId('B') }); else d.update('badges', r.id, r); d.log(`Saved badge ${r.name}`); toast('Badge saved'); }}
        onClose={() => setEdit(null)} />}
    </Card>
  );
}

/** Where each kind of XP in the app comes from, and where the admin sets it. */
function XpSources() {
  const d = usePortal();
  const xps = d.products.filter(p => p.rewardEligible).map(p => Number(p.xp) || 0);
  const missionXp = d.missions.filter(m => m.status === 'Active').map(m => Number(m.xp));
  const range = (v: number[]) => (v.length ? `${Math.min(...v)}–${Math.max(...v)} XP` : '—');
  const rows: [string, string, string, string][] = [
    ['QR / scratch scan', `${range(xps)} per coil`, 'Product default, overridable per QR batch', '/products'],
    ['Mission completed', range(missionXp), 'Each mission’s reward', '/missions'],
    ['Successful referral', `${d.settings.referral.referrerXp} XP`, 'Referral rules', '/referrals?tab=referral-rules'],
    ['Manual adjustment', 'Any amount', 'XP History → Adjust XP', '/rewards?tab=xp-history'],
  ];
  return (
    <Card title="XP sources">
      <div className="callout info"><Info size={16} /><span>The app awards XP only from these sources. XP is separate from the PKR cash wallet. Coil authenticity checks (Asal ki Pehchan Krn) do not award XP.</span></div>
      <Table headers={['Source', 'Current XP', 'Configured in', '']}>
        {rows.map(([src, xp, where, href]) => <tr key={src}><td><b>{src}</b></td><td>{xp}</td><td>{where}</td><td><Link className="text-link" href={href}>Open</Link></td></tr>)}
      </Table>
    </Card>
  );
}

function XpHistory() {
  const d = usePortal(), toast = useToast();
  const [q, setQ] = useState(''), [activity, setActivity] = useState(''), [adjust, setAdjust] = useState(false);
  const rows = useMemo(() => d.xpHistory.filter(x => (!activity || x.activity === activity) && matches({ ...x, name: d.person(x.electricianId)?.name }, q)), [d, q, activity]);
  const { shown, pager } = usePaged(rows, 12, [q, activity]);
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
          const e = d.person(r.electricianId)!; const v = Number(r.xp);
          d.postXp({ electricianId: e.id, activity: 'Manual adjustment', xp: v, reference: 'ADMIN', note: r.note });
          d.log(`XP adjusted ${v > 0 ? '+' : ''}${v} for ${e.name}`); toast('XP adjusted');
        }}
        onClose={() => setAdjust(false)} />}
    </Card>
  );
}
