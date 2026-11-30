'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Ban, Gift, Hourglass, Users, X } from 'lucide-react';
import { Row, usePortal } from '@/components/portal-provider';
import { Btn, Card, ConfirmDialog, Field, FilterSelect, Metric, PageHead, PersonLink, SearchBox, Status, Table, Tabs, ToggleRow, Toolbar, matches, usePaged, useTab, useToast } from '@/components/ui';
import { num, rs } from '@/lib/format';

const TABS = ['Overview', 'Referral Records', 'Referral Rules'];
const STATUSES = ['Pending first scan', 'Rewarded', 'Rejected', 'Revoked'];

export default function Referrals() {
  const [tab, setTab] = useTab(TABS);
  return (
    <>
      <PageHead title="Referrals" sub="Refer & Earn in the app: the referrer is rewarded when the invited electrician completes their first verified scan." />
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
    return { e, total: own.length, rewarded: own.filter(r => r.status === 'Rewarded').length, earned: own.filter(r => r.status === 'Rewarded').reduce((n, r) => n + Number(r.cash || 0), 0) };
  }).filter(x => x.total).sort((a, b) => b.rewarded - a.rewarded || b.total - a.total).slice(0, 8);
  return (
    <>
      <div className="metric-grid four">
        <Metric label="Invited" value={num(d.referrals.length)} icon={Users} />
        <Metric label="Waiting for first scan" value={num(by('Pending first scan'))} icon={Hourglass} href="/referrals?tab=referral-records" />
        <Metric label="Revoked for abuse" value={num(by('Revoked'))} icon={Ban} tone={by('Revoked') ? 'red' : 'gold'} />
        <Metric label="Referral bonuses paid" value={rs(paid)} icon={Gift} tone="green" />
      </div>
      <Card title="Top referrers">
        <Table headers={['Electrician', 'Referral code', 'City', 'Invited', 'Rewarded', 'Earned']} empty="No referrals yet.">
          {leaders.map(({ e, total, rewarded, earned }) => <tr key={e.id}><td><PersonLink id={e.id} name={e.name} sub={e.id} /></td><td className="mono">{e.referralCode}</td><td>{e.city}</td><td>{total}</td><td>{rewarded}</td><td><b>{rs(earned)}</b></td></tr>)}
        </Table>
      </Card>
    </>
  );
}

function Records() {
  const d = usePortal(), toast = useToast();
  const cfg = d.settings.referral;
  const [q, setQ] = useState(''), [status, setStatus] = useState('');
  const [action, setAction] = useState<{ r: Row; kind: 'reject' | 'revoke' } | null>(null);
  const name = (id: string) => d.person(id)?.name || id;
  const scans = (id: string) => Number(d.person(id)?.verifiedScans || 0);
  const rows = useMemo(() => d.referrals.filter(r => (!status || r.status === status) && matches({ ...r, a: name(r.referrerId), b: name(r.referredId) }, q)), [d, q, status]); // eslint-disable-line react-hooks/exhaustive-deps
  const { shown, pager } = usePaged(rows, 10, [q, status]);

  /** Credits a referral the app did not credit automatically (e.g. the friend's first scan was approved after review). */
  const credit = (r: Row) => {
    if (!cfg.enabled) return toast('Refer & Earn is turned off in Referral Rules');
    d.update('referrals', r.id, { status: 'Rewarded', cash: cfg.referrerCash, xp: cfg.referrerXp, note: 'Credited by admin' });
    d.postLedger({ electricianId: r.referrerId, type: 'Referral bonus', amount: Number(cfg.referrerCash), reference: r.id, note: `Referred ${name(r.referredId)}` });
    if (Number(cfg.referrerXp)) d.postXp({ electricianId: r.referrerId, activity: 'Successful referral', xp: Number(cfg.referrerXp), reference: r.id });
    d.notify(r.referrerId, 'Payment', 'Referral bonus credited', `${rs(cfg.referrerCash)} and ${cfg.referrerXp} XP added for referring ${name(r.referredId)}.`);
    d.log(`Referral bonus credited for ${r.id}`, 'wallet');
    toast(`${rs(cfg.referrerCash)} credited to ${name(r.referrerId)}`);
  };
  const close = (r: Row, kind: 'reject' | 'revoke', note: string) => {
    if (kind === 'revoke') {
      d.postLedger({ electricianId: r.referrerId, type: 'Manual debit', amount: -Number(r.cash || 0), reference: r.id, note: `Referral revoked: ${note}` });
      if (Number(r.xp)) d.postXp({ electricianId: r.referrerId, activity: 'Referral revoked', xp: -Number(r.xp), reference: r.id, note });
    }
    d.update('referrals', r.id, { status: kind === 'revoke' ? 'Revoked' : 'Rejected', note });
    d.log(`Referral ${r.id} ${kind === 'revoke' ? 'revoked' : 'rejected'}`, 'flag');
    toast(kind === 'revoke' ? 'Referral revoked and bonus reversed' : 'Referral rejected');
  };

  return (
    <Card>
      <Toolbar>
        <SearchBox value={q} onChange={setQ} placeholder="Search referrer or invited electrician…" />
        <FilterSelect label="All statuses" value={status} onChange={setStatus} options={STATUSES} />
      </Toolbar>
      <Table headers={['Referral', 'Referrer', 'Invited electrician', 'Joined', 'Verified scans', 'Bonus', 'Status', '']}>
        {shown.map(r => {
          const n = scans(r.referredId), ok = n >= Number(cfg.qualifyScans);
          return (
            <tr key={r.id}>
              <td className="mono">{r.id}</td><td><Link className="row-link" href={`/electricians/${r.referrerId}`}>{name(r.referrerId)}</Link><small className="subcell mono">{d.person(r.referrerId)?.referralCode}</small></td>
              <td><Link className="row-link" href={`/electricians/${r.referredId}`}>{name(r.referredId)}</Link><small className="subcell">{d.person(r.referredId)?.city}</small></td>
              <td>{r.date}</td><td className={ok ? 'positive-amount' : ''}>{n} / {cfg.qualifyScans}</td>
              <td>{r.status === 'Rewarded' ? `${rs(r.cash)} · ${r.xp} XP` : '—'}</td><td><Status>{r.status}</Status>{r.note && <small className="subcell">{r.note}</small>}</td>
              <td><div className="row-actions">
                {r.status === 'Pending first scan' && <Btn small icon={Gift} disabled={!ok} title={ok ? 'Credit the bonus now' : 'The invited electrician has no verified scan yet'} onClick={() => credit(r)}>Credit bonus</Btn>}
                {r.status === 'Pending first scan' && <Btn small variant="ghost" icon={X} onClick={() => setAction({ r, kind: 'reject' })}>Reject</Btn>}
                {r.status === 'Rewarded' && <Btn small variant="ghost" icon={Ban} onClick={() => setAction({ r, kind: 'revoke' })}>Revoke</Btn>}
              </div></td>
            </tr>
          );
        })}
      </Table>
      {pager}
      {action && <ConfirmDialog title={action.kind === 'revoke' ? 'Revoke this referral?' : 'Reject this referral?'}
        message={action.kind === 'revoke' ? `${rs(action.r.cash)} and ${action.r.xp} XP will be deducted from ${name(action.r.referrerId)}. Use this for fake or self-referrals.` : 'No bonus will be credited for this referral.'}
        confirmLabel={action.kind === 'revoke' ? 'Revoke' : 'Reject'} danger noteLabel="Reason" noteRequired
        onConfirm={note => close(action.r, action.kind, note)} onClose={() => setAction(null)} />}
    </Card>
  );
}

function Rules() {
  const d = usePortal(), toast = useToast();
  const [f, setF] = useState<Row>(d.settings.referral);
  const [err, setErr] = useState('');
  const num_ = (k: string, label: string, hint?: string) => <Field label={label} hint={hint}><input className="input" type="number" min={0} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} /></Field>;
  const save = () => {
    const keys = ['referrerCash', 'referrerXp', 'qualifyScans', 'monthlyCap'];
    if (keys.some(k => f[k] === '' || Number(f[k]) < 0)) return setErr('All values must be zero or more.');
    if (Number(f.qualifyScans) < 1) return setErr('At least one verified scan is required to qualify.');
    d.setSection('settings', 'referral', Object.fromEntries(Object.entries(f).map(([k, v]) => [k, keys.includes(k) ? Number(v) : v])));
    d.log('Updated referral rules'); toast('Referral rules saved'); setErr('');
  };
  return (
    <Card title="Referral rules">
      <ToggleRow title="Refer & Earn enabled" desc="When off, the app hides Refer & Earn and no referral bonuses are credited." on={!!f.enabled} onChange={v => setF({ ...f, enabled: v })} />
      <div className="form-grid">
        {num_('referrerCash', 'Referrer bonus (PKR)', 'App shows “PKR 150 + 80 XP per qualified friend”')}
        {num_('referrerXp', 'Referrer XP')}
        {num_('qualifyScans', 'Verified scans to qualify', 'The app uses the friend’s first verified scan (1)')}
        {num_('monthlyCap', 'Max rewarded referrals per month', 'Anti-abuse limit per referrer')}
      </div>
      <p className="card-note">The invited electrician does not receive a joining bonus in the current app.</p>
      {err && <p className="error-msg">{err}</p>}
      <div className="form-actions"><Btn variant="secondary" onClick={() => setF(d.settings.referral)}>Reset</Btn><Btn onClick={save}>Save rules</Btn></div>
    </Card>
  );
}
