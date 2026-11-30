'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, Gift, Hourglass, Users, X } from 'lucide-react';
import { Row, usePortal } from '@/components/portal-provider';
import { Btn, Card, ConfirmDialog, Field, FilterSelect, Metric, PageHead, PersonLink, SearchBox, Status, Table, Tabs, ToggleRow, Toolbar, matches, usePaged, useTab, useToast } from '@/components/ui';
import { num, rs } from '@/lib/format';

const TABS = ['Overview', 'Referral Records', 'Referral Rules'];

export default function Referrals() {
  const [tab, setTab] = useTab(TABS);
  return (
    <>
      <PageHead title="Referrals" sub="Electricians inviting electricians — track qualification and referral rewards." />
      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      {tab === 'Overview' && <Overview />}
      {tab === 'Referral Records' && <Records />}
      {tab === 'Referral Rules' && <Rules />}
    </>
  );
}

function Overview() {
  const d = usePortal();
  const by = (s: string) => d.referrals.filter(r => r.status === s).length;
  const paid = d.referrals.filter(r => r.status === 'Rewarded').reduce((n, r) => n + Number(r.cash || 0), 0);
  const leaders = d.electricians.map(e => {
    const own = d.referrals.filter(r => r.referrerId === e.id);
    return { e, total: own.length, rewarded: own.filter(r => r.status === 'Rewarded').length, earned: own.reduce((n, r) => n + Number(r.cash || 0), 0) };
  }).filter(x => x.total).sort((a, b) => b.rewarded - a.rewarded || b.total - a.total).slice(0, 8);
  return (
    <>
      <div className="metric-grid four">
        <Metric label="Total referrals" value={num(d.referrals.length)} icon={Users} />
        <Metric label="Awaiting qualification" value={num(by('Pending'))} icon={Hourglass} />
        <Metric label="Qualified, not yet rewarded" value={num(by('Qualified'))} icon={Check} tone={by('Qualified') ? 'red' : 'gold'} href="/referrals?tab=referral-records" />
        <Metric label="Referral rewards paid" value={rs(paid)} icon={Gift} tone="green" />
      </div>
      <Card title="Top referrers">
        <Table headers={['Electrician', 'City', 'Referrals', 'Rewarded', 'Earned']} empty="No referrals yet.">
          {leaders.map(({ e, total, rewarded, earned }) => <tr key={e.id}><td><PersonLink id={e.id} name={e.name} sub={e.id} /></td><td>{e.city}</td><td>{total}</td><td>{rewarded}</td><td><b>{rs(earned)}</b></td></tr>)}
        </Table>
      </Card>
    </>
  );
}

function Records() {
  const d = usePortal(), toast = useToast();
  const cfg = d.settings.referral;
  const [q, setQ] = useState(''), [status, setStatus] = useState('');
  const [rejecting, setRejecting] = useState<Row | null>(null);
  const name = (id: string) => d.person(id)?.name || id;
  const scans = (id: string) => d.rewardScans.filter(s => s.electricianId === id && s.status === 'Credited').length;
  const rows = useMemo(() => d.referrals.filter(r => (!status || r.status === status) && matches({ ...r, a: name(r.referrerId), b: name(r.referredId) }, q)), [d, q, status]); // eslint-disable-line react-hooks/exhaustive-deps
  const { shown, pager } = usePaged(rows, 10, [q, status]);

  const qualify = (r: Row) => { d.update('referrals', r.id, { status: 'Qualified' }); d.log(`Referral ${r.id} qualified`); toast('Referral marked qualified'); };
  const reward = (r: Row) => {
    if (!cfg.enabled) return toast('Referral rewards are disabled in Referral Rules');
    d.update('referrals', r.id, { status: 'Rewarded', cash: cfg.referrerCash, xp: cfg.referrerXp });
    d.postLedger({ electricianId: r.referrerId, type: 'Referral reward', amount: Number(cfg.referrerCash), reference: r.id, note: `Referred ${name(r.referredId)}` });
    if (Number(cfg.refereeCash)) d.postLedger({ electricianId: r.referredId, type: 'Referral reward', amount: Number(cfg.refereeCash), reference: r.id, note: 'Joining bonus' });
    if (Number(cfg.referrerXp)) d.postXp({ electricianId: r.referrerId, activity: 'Successful referral', xp: Number(cfg.referrerXp), reference: r.id });
    d.notify(r.referrerId, 'Payment', 'Referral reward credited', `${rs(cfg.referrerCash)} added for referring ${name(r.referredId)}.`);
    if (Number(cfg.refereeCash)) d.notify(r.referredId, 'Payment', 'Joining bonus credited', `${rs(cfg.refereeCash)} joining bonus added to your wallet.`);
    d.log(`Referral reward credited for ${r.id}`, 'wallet');
    toast(`${rs(cfg.referrerCash)} credited to ${name(r.referrerId)}`);
  };

  return (
    <Card>
      <Toolbar>
        <SearchBox value={q} onChange={setQ} placeholder="Search referrer or referred…" />
        <FilterSelect label="All statuses" value={status} onChange={setStatus} options={['Pending', 'Qualified', 'Rewarded', 'Rejected']} />
      </Toolbar>
      <Table headers={['Referral', 'Referrer', 'Referred electrician', 'Date', 'Qualifying scans', 'Reward', 'Status', '']}>
        {shown.map(r => {
          const n = scans(r.referredId), ok = n >= Number(cfg.qualifyScans);
          return (
            <tr key={r.id}>
              <td className="mono">{r.id}</td><td><Link className="row-link" href={`/electricians/${r.referrerId}`}>{name(r.referrerId)}</Link></td><td><Link className="row-link" href={`/electricians/${r.referredId}`}>{name(r.referredId)}</Link><small className="subcell">{d.person(r.referredId)?.verification === 'Pending' ? 'Pending verification' : d.person(r.referredId)?.city}</small></td>
              <td>{r.date}</td><td className={ok ? 'positive-amount' : ''}>{n} / {cfg.qualifyScans}</td>
              <td>{r.status === 'Rewarded' ? `${rs(r.cash)} · ${r.xp} XP` : '—'}</td><td><Status>{r.status}</Status>{r.note && <small className="subcell">{r.note}</small>}</td>
              <td><div className="row-actions">
                {r.status === 'Pending' && <Btn small variant={ok ? 'primary' : 'secondary'} onClick={() => qualify(r)} title={ok ? '' : 'Referred electrician has not met the scan requirement yet'}>Qualify</Btn>}
                {r.status === 'Qualified' && <Btn small icon={Gift} onClick={() => reward(r)}>Credit reward</Btn>}
                {['Pending', 'Qualified'].includes(r.status) && <Btn small variant="ghost" icon={X} onClick={() => setRejecting(r)}>Reject</Btn>}
              </div></td>
            </tr>
          );
        })}
      </Table>
      {pager}
      {rejecting && <ConfirmDialog title="Reject referral?" message="No reward will be credited for this referral." confirmLabel="Reject" danger noteLabel="Reason" noteRequired
        onConfirm={note => { d.update('referrals', rejecting.id, { status: 'Rejected', note }); d.log(`Referral ${rejecting.id} rejected`); toast('Referral rejected'); }}
        onClose={() => setRejecting(null)} />}
    </Card>
  );
}

function Rules() {
  const d = usePortal(), toast = useToast();
  const [f, setF] = useState<Row>(d.settings.referral);
  const [err, setErr] = useState('');
  const num_ = (k: string, label: string, hint?: string) => <Field label={label} hint={hint}><input className="input" type="number" min={0} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} /></Field>;
  const save = () => {
    const keys = ['referrerCash', 'referrerXp', 'refereeCash', 'qualifyScans', 'monthlyCap'];
    if (keys.some(k => f[k] === '' || Number(f[k]) < 0)) return setErr('All values must be zero or more.');
    if (Number(f.qualifyScans) < 1) return setErr('At least one qualifying scan is required.');
    d.setSection('settings', 'referral', Object.fromEntries(Object.entries(f).map(([k, v]) => [k, keys.includes(k) ? Number(v) : v])));
    d.log('Updated referral rules'); toast('Referral rules saved'); setErr('');
  };
  return (
    <Card title="Referral rules">
      <ToggleRow title="Referral program enabled" desc="When off, the Refer & Earn screen is hidden in the app and no rewards are credited." on={!!f.enabled} onChange={v => setF({ ...f, enabled: v })} />
      <div className="form-grid">
        {num_('referrerCash', 'Referrer cash reward (Rs.)')}
        {num_('referrerXp', 'Referrer XP reward')}
        {num_('refereeCash', 'New electrician joining bonus (Rs.)', 'Set to 0 to disable')}
        {num_('qualifyScans', 'Qualifying scans', 'Credited scans the referred electrician must complete')}
        {num_('monthlyCap', 'Max rewarded referrals per month')}
      </div>
      {err && <p className="error-msg">{err}</p>}
      <div className="form-actions"><Btn variant="secondary" onClick={() => setF(d.settings.referral)}>Reset</Btn><Btn onClick={save}>Save rules</Btn></div>
    </Card>
  );
}
