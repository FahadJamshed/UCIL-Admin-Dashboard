'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Ban, BadgeCheck, Eye, EyeOff, LockOpen, Pencil, Power, UserCheck, Wallet } from 'lucide-react';
import { Row, usePortal } from '@/components/portal-provider';
import {
  ActionMenu, Card, ConfirmDialog, DetailGrid, DetailHeader, Facts, Field, LinkBtn, RecordNotFound, Status, Table, Tabs,
  Btn, useForm, useTab, useToast,
} from '@/components/ui';
import { num, rs } from '@/lib/format';
import { CITIES, SPECIALIZATIONS, isLocked, validateElectrician } from './electricians';
import { badgeValue } from './rewards';
import { amountCell } from './wallet';

const TABS = ['Overview', 'Wallet', 'Scan History', 'XP & Badges'];
const years = (v: unknown) => (v === '' || v === undefined || v === null ? '—' : `${v} year${Number(v) === 1 ? '' : 's'}`);

export function ElectricianProfile({ id }: { id: string }) {
  const d = usePortal(), toast = useToast(), router = useRouter();
  const [tab, setTab] = useTab(TABS);
  const [confirm, setConfirm] = useState<'block' | 'deactivate' | null>(null);
  const e = d.person(id);
  if (!e) return <RecordNotFound what="electrician" back="/electricians" backLabel="Back to Electricians" />;
  const locked = isLocked(e, d.settings.security?.maxLoginAttempts || 5);

  const setStatus = (status: string, note = '') => { d.update('electricians', e.id, { status, statusNote: note }); d.log(`${e.name} set to ${status}`, 'user'); toast(`${e.name} is now ${status.toLowerCase()}`); };
  const unlock = () => { d.update('electricians', e.id, { failedAttempts: 0, lockedUntil: '' }); d.log(`Unlocked ${e.name}`, 'user'); toast(`${e.name} unlocked`); };
  const toggleBoard = () => { d.update('electricians', e.id, { leaderboardHidden: !e.leaderboardHidden }); d.log(`${e.name} ${e.leaderboardHidden ? 'shown on' : 'hidden from'} leaderboard`, 'user'); toast(e.leaderboardHidden ? 'Shown on leaderboard' : 'Hidden from leaderboard'); };

  return (
    <>
      <DetailHeader back="/electricians" backLabel="Back to Electricians" title={e.name} avatar={e.name}
        badges={<><Status>{e.status}</Status>{locked && <Status>Locked out</Status>}{e.leaderboardHidden && <span className="tag">Hidden from leaderboard</span>}<span className="mono">{e.id}</span></>}
        actions={<>
          <LinkBtn href={`/electricians/${e.id}/edit`} icon={Pencil}>Edit Profile</LinkBtn>
          <ActionMenu items={[
            { label: 'Unlock account', icon: LockOpen, onClick: unlock, hidden: !locked },
            { label: 'Verify CNIC', icon: BadgeCheck, onClick: () => { d.update('electricians', e.id, { cnicStatus: 'Verified' }); d.log(`Verified CNIC of ${e.name}`, 'user'); toast('CNIC verified'); }, hidden: e.cnicStatus !== 'Pending' },
            { label: 'Activate account', icon: UserCheck, onClick: () => setStatus('Active'), hidden: e.status === 'Active' || e.status === 'Deleted' },
            { label: 'Deactivate account', icon: Power, onClick: () => setConfirm('deactivate'), hidden: e.status !== 'Active' },
            { label: e.leaderboardHidden ? 'Show on leaderboard' : 'Hide from leaderboard', icon: e.leaderboardHidden ? Eye : EyeOff, onClick: toggleBoard },
            { label: 'Wallet adjustment', icon: Wallet, onClick: () => router.push(`/wallet?tab=manual-adjustments&electrician=${e.id}`) },
            { label: 'Block account', icon: Ban, onClick: () => setConfirm('block'), danger: true, hidden: e.status === 'Blocked' || e.status === 'Deleted' },
          ]} />
        </>} />

      <Facts items={[
        ['Phone', e.phone], ['City / Area', `${e.city}${e.area ? ' · ' + e.area : ''}`], ['Specialization', e.specialization || '—'], ['Experience', years(e.experience)],
        ['Rank', <span key="r" className="rank-pill">{e.rank}</span>], ['XP', num(e.xp)], ['Referral code', <span key="c" className="mono">{e.referralCode}</span>],
      ]} />

      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      {tab === 'Overview' && <Overview e={e} onTab={setTab} />}
      {tab === 'Wallet' && <WalletTab e={e} />}
      {tab === 'Scan History' && <ScanTab e={e} />}
      {tab === 'XP & Badges' && <XpTab e={e} />}

      {confirm && <ConfirmDialog title={confirm === 'block' ? `Block ${e.name}?` : `Deactivate ${e.name}?`}
        message={confirm === 'block' ? 'Blocked electricians cannot scan, redeem or withdraw, and are removed from the leaderboard. Use this for fraud or policy violations.' : 'The electrician will not be able to log in until reactivated.'}
        confirmLabel={confirm === 'block' ? 'Block' : 'Deactivate'} danger={confirm === 'block'} noteLabel="Reason" noteRequired={confirm === 'block'}
        onConfirm={note => setStatus(confirm === 'block' ? 'Blocked' : 'Inactive', note)} onClose={() => setConfirm(null)} />}
    </>
  );
}

function Overview({ e, onTab }: { e: Row; onTab: (t: string) => void }) {
  const d = usePortal();
  const paid = d.withdrawals.filter(w => w.electricianId === e.id && w.status === 'Paid').reduce((n, w) => n + w.amount, 0);
  const open = d.withdrawals.filter(w => w.electricianId === e.id && !['Paid', 'Rejected'].includes(w.status));
  const flagged = d.rewardScans.filter(s => s.electricianId === e.id && s.status !== 'Credited').length;
  const deletion = d.deleteRequests.find(r => r.electricianId === e.id && r.status === 'Pending');
  const referrer = e.referredBy ? d.person(e.referredBy) : undefined;
  const calc = d.settings.calculator || { discountCapEnabled: false, defaultMaxDiscount: 15 };
  const discount = !calc.discountCapEnabled ? 'Not capped (0–100%)' : `Up to ${e.maxDiscount !== '' && e.maxDiscount !== undefined ? e.maxDiscount : calc.defaultMaxDiscount}%${e.maxDiscount !== '' && e.maxDiscount !== undefined ? ' (own limit)' : ' (default)'}`;
  return (
    <div className="two-col">
      <Card title="Profile details">
        <DetailGrid items={[
          ['Full name', e.name], ['Mobile number', e.phone], ['City', e.city], ['Work area', e.area || '—'],
          ['Experience', years(e.experience)], ['Specialization', e.specialization || '—'], ['Registered', e.joined], ['Referral code', <span key="c" className="mono">{e.referralCode}</span>],
          ['Referred by', referrer ? <Link key="r" className="row-link" href={`/electricians/${referrer.id}`}>{referrer.name}</Link> : '—'],
          ['CNIC (prize winners)', <span key="n">{e.cnic || '—'} <Status>{e.cnicStatus || 'Not submitted'}</Status></span>],
          ['Calculator discount', discount],
          ['App notifications', `Payments ${e.notificationPrefs?.payments === false ? 'off' : 'on'} · Redemptions ${e.notificationPrefs?.redemptions === false ? 'off' : 'on'}`],
          ['Account status', <Status key="s">{e.status}</Status>], ['Status note', e.statusNote || '—'],
        ]} />
        {deletion && <p className="card-note top-gap">Account deletion requested on {deletion.date}. <Link className="text-link" href="/electricians?tab=deletion-requests">Review request</Link></p>}
      </Card>
      <div>
        <Card title="Wallet summary" action={<button className="text-link" onClick={() => onTab('Wallet')}>View wallet</button>}>
          <DetailGrid items={[['Available balance', <b key="b">{rs(e.balance)}</b>], ['Pending rewards', rs(e.pending || 0)], ['Lifetime earned', rs(e.lifetime)], ['Withdrawn', rs(paid)], ['Open withdrawals', open.length ? `${open.length} · ${rs(open.reduce((n, w) => n + w.amount, 0))}` : 'None']]} />
        </Card>
        <Card title="Activity summary" action={<button className="text-link" onClick={() => onTab('Scan History')}>View scans</button>}>
          <DetailGrid items={[['Verified coils (total)', num(e.verifiedScans)], ['Flagged scan attempts', flagged], ['Coil authenticity checks', d.coilChecks.filter(c => c.electricianId === e.id).length], ['Referrals made', d.referrals.filter(r => r.referrerId === e.id).length], ['Missions joined', d.missionParticipants.filter(p => p.electricianId === e.id).length], ['Badges earned', d.badges.filter(b => b.status === 'Active' && badgeValue(d, e, b.metric) >= Number(b.target)).length]]} />
        </Card>
      </div>
    </div>
  );
}

function WalletTab({ e }: { e: Row }) {
  const d = usePortal();
  const ledger = d.ledger.filter(t => t.electricianId === e.id);
  const withdrawals = d.withdrawals.filter(w => w.electricianId === e.id);
  return (
    <>
      <Card title="Withdrawal requests">
        <Table headers={['Request', 'Amount', 'Bank account', 'Requested', 'Status']} empty="No withdrawal requests.">
          {withdrawals.map(w => <tr key={w.id}><td><Link className="row-link mono" href={`/wallet/withdrawals/${w.id}`}>{w.id}</Link></td><td><b>{rs(w.amount)}</b></td><td>{w.bankName}<small className="subcell mono">{w.accountNumber}</small></td><td>{w.date}</td><td><Status>{w.status}</Status></td></tr>)}
        </Table>
      </Card>
      <Card title="Wallet ledger" action={<span className="muted">Available {rs(e.balance)}{e.pending ? ` · pending ${rs(e.pending)}` : ''}</span>}>
        <Table headers={['Date', 'Type', 'Reference', 'Note', 'Status', 'Amount']} empty="No wallet transactions yet.">
          {ledger.map(t => <tr key={t.id}><td>{t.date}</td><td>{t.type}</td><td className="mono">{t.reference}</td><td className="wrap">{t.note || '—'}</td><td><Status>{t.status || 'Completed'}</Status></td><td className={t.status === 'Failed' ? 'struck' : ''}>{amountCell(t.amount)}</td></tr>)}
        </Table>
      </Card>
    </>
  );
}

function ScanTab({ e }: { e: Row }) {
  const d = usePortal();
  const scans = d.rewardScans.filter(s => s.electricianId === e.id);
  const coil = d.coilChecks.filter(c => c.electricianId === e.id);
  return (
    <>
      <Card title="Reward scans (QR & scratch)">
        <Table headers={['Code', 'Method', 'Product', 'Date', 'Reward', 'Outcome']} empty="No reward scans in this log.">
          {scans.map(s => <tr key={s.id}><td><Link className="row-link mono" href={`/coil-verification?tab=reward-scans&open=${s.id}`}>{s.code}</Link></td><td>{s.method}</td><td>{d.product(s.productId)?.name || '—'}</td><td>{s.date}</td><td>{s.status === 'Credited' ? `${rs(s.cash)} + ${s.xp} XP` : '—'}</td><td><Status>{s.status}</Status></td></tr>)}
        </Table>
      </Card>
      <Card title="Asal ki Pehchan Krn checks">
        <Table headers={['Serial', 'Product', 'Date', 'Result', 'Report']} empty="No coil checks yet.">
          {coil.map(c => <tr key={c.id}><td><Link className="row-link mono" href={`/coil-verification?open=${c.id}`}>{c.serial}</Link></td><td>{d.product(c.productId)?.name || 'Not recognised'}</td><td>{c.date}</td><td><Status>{c.result}</Status></td><td>{c.reported ? <Status>{c.reportStatus || 'Open'}</Status> : '—'}</td></tr>)}
        </Table>
      </Card>
    </>
  );
}

function XpTab({ e }: { e: Row }) {
  const d = usePortal();
  const xp = d.xpHistory.filter(x => x.electricianId === e.id);
  const levels = [...d.rankLevels].filter(r => r.status === 'Active').sort((a, b) => a.minXp - b.minXp);
  const next = levels.find(r => r.minXp > e.xp);
  const current = [...levels].reverse().find(r => r.minXp <= e.xp);
  const pct = next ? Math.round(((e.xp - (current?.minXp || 0)) / (next.minXp - (current?.minXp || 0))) * 100) : 100;
  return (
    <>
      <Card title="Rank progress">
        <div className="rank-progress">
          <span><b>{e.rank}</b> · {num(e.xp)} XP</span>
          <span className="muted">{next ? `${num(next.minXp - e.xp)} XP to ${next.name}` : 'Highest rank reached'}</span>
        </div>
        <div className="progress large"><i style={{ width: `${pct}%` }} /></div>
      </Card>
      <Card title="Badges">
        <div className="badge-chips">
          {d.badges.filter(b => b.status === 'Active').map(b => {
            const v = badgeValue(d, e, b.metric), got = v >= Number(b.target);
            return <span key={b.id} className={`badge-chip${got ? ' earned' : ''}`} title={b.description}><b>{b.name}</b><small>{got ? 'Earned' : `${num(Math.min(v, b.target))} / ${num(b.target)}`}</small></span>;
          })}
        </div>
      </Card>
      <Card title="XP history">
        <Table headers={['Date', 'Activity', 'Reference', 'XP']} empty="No XP earned yet.">
          {xp.map(x => <tr key={x.id}><td>{x.date}</td><td>{x.activity}{x.note && <small className="subcell">{x.note}</small>}</td><td className="mono">{x.reference}</td><td className={x.xp < 0 ? 'negative' : 'positive-amount'}>{x.xp > 0 ? '+' : ''}{x.xp}</td></tr>)}
        </Table>
      </Card>
    </>
  );
}

/* ---------- Edit screen ---------- */
export function ElectricianEdit({ id }: { id: string }) {
  const d = usePortal(), toast = useToast(), router = useRouter();
  const e = d.person(id);
  const [f, set] = useForm<Row>(e ? { ...e, experience: e.experience ?? '', maxDiscount: e.maxDiscount ?? '' } : {});
  const [err, setErr] = useState('');
  if (!e) return <RecordNotFound what="electrician" back="/electricians" backLabel="Back to Electricians" />;
  const profile = `/electricians/${e.id}`;
  const save = () => {
    const problem = validateElectrician(f, d.electricians, e.id);
    if (problem) return setErr(problem);
    const cnic = String(f.cnic || '').trim();
    d.update('electricians', e.id, {
      name: f.name.trim(), phone: String(f.phone).replace(/[\s-]/g, ''), city: f.city, area: String(f.area || '').trim(), specialization: f.specialization,
      experience: f.experience === '' ? '' : Number(f.experience), maxDiscount: f.maxDiscount === '' ? '' : Number(f.maxDiscount),
      cnic, cnicStatus: cnic && cnic !== e.cnic ? 'Pending' : cnic ? e.cnicStatus : 'Not submitted',
    });
    d.log(`Updated profile of ${f.name.trim()}`, 'user');
    toast('Profile updated');
    router.push(profile);
  };
  const input = (key: string, label: string, props: Record<string, unknown> = {}) => (
    <Field label={label}><input className="input" value={f[key] ?? ''} onChange={x => { set(key, x.target.value); setErr(''); }} {...props} /></Field>
  );
  return (
    <>
      <DetailHeader back={profile} backLabel={`Back to ${e.name}`} title="Edit profile" avatar={e.name} badges={<><span className="muted">{e.name}</span><span className="mono">{e.id}</span></>} />
      <Card className="form-page">
        <section className="form-section">
          <div><h3>Personal details</h3><p>Same fields as the app’s Edit Profile sheet.</p></div>
          <div className="form-grid">
            {input('name', 'Full name')}
            {input('phone', 'Mobile number', { placeholder: '03XXXXXXXXX' })}
          </div>
        </section>
        <section className="form-section">
          <div><h3>Location</h3><p>Used for the city leaderboard and Nearby Shops sorting.</p></div>
          <div className="form-grid">
            <Field label="City"><select className="input" value={f.city} onChange={x => set('city', x.target.value)}><option value="">Select city</option>{[...new Set([...CITIES, e.city])].map(c => <option key={c}>{c}</option>)}</select></Field>
            {input('area', 'Work area')}
          </div>
        </section>
        <section className="form-section">
          <div><h3>Professional</h3><p>Shown on the electrician’s app profile card.</p></div>
          <div className="form-grid">
            {input('experience', 'Years of experience', { type: 'number', min: 0, max: 50 })}
            <Field label="Specialization"><select className="input" value={f.specialization} onChange={x => set('specialization', x.target.value)}>{[...new Set([...SPECIALIZATIONS, e.specialization].filter(Boolean))].map(s => <option key={s}>{s}</option>)}</select></Field>
          </div>
        </section>
        <section className="form-section">
          <div><h3>Admin only</h3><p>Not editable by the electrician.</p></div>
          <div className="form-grid">
            {input('cnic', 'CNIC (for prize winners)', { placeholder: '35202-1234567-1' })}
            <Field label="Max calculator discount (%)" hint={d.settings.calculator?.discountCapEnabled ? `Leave empty to use the default (${d.settings.calculator.defaultMaxDiscount}%)` : 'Applies only when the discount cap is on in Settings'}><input className="input" type="number" min={0} max={100} value={f.maxDiscount ?? ''} onChange={x => { set('maxDiscount', x.target.value); setErr(''); }} /></Field>
          </div>
        </section>
        <p className="card-note">Account status, lockout, leaderboard visibility and rank are managed from the profile actions and Rewards & Ranking. A new or changed CNIC goes to CNIC Verification.</p>
        {err && <p className="error-msg">{err}</p>}
        <div className="form-actions sticky-actions">
          <LinkBtn href={profile} variant="secondary">Cancel</LinkBtn>
          <Btn onClick={save}>Save Changes</Btn>
        </div>
      </Card>
    </>
  );
}
