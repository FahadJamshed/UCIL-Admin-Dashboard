'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Ban, BadgeCheck, Pencil, Power, UserCheck, Wallet } from 'lucide-react';
import { Row, usePortal } from '@/components/portal-provider';
import {
  ActionMenu, Btn, Card, ConfirmDialog, DetailGrid, DetailHeader, Facts, Field, LinkBtn, RecordNotFound, Status, Table, Tabs,
  useForm, useTab, useToast,
} from '@/components/ui';
import { num, rs } from '@/lib/format';
import { CITIES, validateElectrician } from './electricians';

const TABS = ['Overview', 'Wallet', 'Scan History', 'XP History'];
const years = (v: unknown) => (v === '' || v === undefined || v === null ? '—' : `${v} year${Number(v) === 1 ? '' : 's'}`);
const amount = (n: number) => <span className={n < 0 ? 'negative' : 'positive-amount'}>{n < 0 ? '−' : '+'}{rs(Math.abs(n))}</span>;

export function ElectricianProfile({ id }: { id: string }) {
  const d = usePortal(), toast = useToast(), router = useRouter();
  const [tab, setTab] = useTab(TABS);
  const [confirm, setConfirm] = useState<'block' | 'deactivate' | null>(null);
  const e = d.person(id);
  if (!e) return <RecordNotFound what="electrician" back="/electricians" backLabel="Back to Electricians" />;

  const setStatus = (status: string, note = '') => { d.update('electricians', e.id, { status, statusNote: note }); d.log(`${e.name} set to ${status}`, 'user'); toast(`${e.name} is now ${status.toLowerCase()}`); };
  const verify = () => { d.update('electricians', e.id, { verification: 'Verified', status: 'Active' }); d.log(`Verified electrician ${e.name}`, 'user'); toast(`${e.name} verified and activated`); };

  return (
    <>
      <DetailHeader back="/electricians" backLabel="Back to Electricians" title={e.name} avatar={e.name}
        badges={<><Status>{e.status}</Status>{e.verification !== 'Verified' && <Status>{e.verification}</Status>}<span className="mono">{e.id}</span></>}
        actions={<>
          <LinkBtn href={`/electricians/${e.id}/edit`} icon={Pencil}>Edit Profile</LinkBtn>
          <ActionMenu items={[
            { label: 'Verify electrician', icon: BadgeCheck, onClick: verify, hidden: e.verification === 'Verified' },
            { label: 'Activate account', icon: UserCheck, onClick: () => setStatus('Active'), hidden: e.status === 'Active' || e.verification !== 'Verified' },
            { label: 'Deactivate account', icon: Power, onClick: () => setConfirm('deactivate'), hidden: e.status !== 'Active' },
            { label: 'Wallet adjustment', icon: Wallet, onClick: () => router.push(`/wallet?tab=manual-adjustments&electrician=${e.id}`), hidden: e.verification !== 'Verified' },
            { label: 'Block account', icon: Ban, onClick: () => setConfirm('block'), danger: true, hidden: e.status === 'Blocked' },
          ]} />
        </>} />

      <Facts items={[
        ['Phone', e.phone], ['City / Area', `${e.city}${e.area ? ' · ' + e.area : ''}`], ['Experience', years(e.experience)],
        ['Rank', <span key="r" className="rank-pill">{e.rank}</span>], ['XP', num(e.xp)], ['Registered', e.joined], ['Verification', <Status key="v">{e.verification}</Status>],
      ]} />

      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      {tab === 'Overview' && <Overview e={e} onTab={setTab} />}
      {tab === 'Wallet' && <WalletTab e={e} />}
      {tab === 'Scan History' && <ScanTab e={e} />}
      {tab === 'XP History' && <XpTab e={e} />}

      {confirm && <ConfirmDialog title={confirm === 'block' ? `Block ${e.name}?` : `Deactivate ${e.name}?`}
        message={confirm === 'block' ? 'Blocked electricians cannot scan, redeem or withdraw. Use this for fraud or policy violations.' : 'The electrician will not be able to log in until reactivated.'}
        confirmLabel={confirm === 'block' ? 'Block' : 'Deactivate'} danger={confirm === 'block'} noteLabel="Reason" noteRequired={confirm === 'block'}
        onConfirm={note => setStatus(confirm === 'block' ? 'Blocked' : 'Inactive', note)} onClose={() => setConfirm(null)} />}
    </>
  );
}

function Overview({ e, onTab }: { e: Row; onTab: (t: string) => void }) {
  const d = usePortal();
  const paid = d.withdrawals.filter(w => w.electricianId === e.id && w.status === 'Paid').reduce((n, w) => n + w.amount, 0);
  const open = d.withdrawals.filter(w => w.electricianId === e.id && !['Paid', 'Rejected'].includes(w.status));
  const scans = d.rewardScans.filter(s => s.electricianId === e.id);
  const deletion = d.deleteRequests.find(r => r.electricianId === e.id && r.status === 'Pending');
  return (
    <div className="two-col">
      <Card title="Profile details">
        <DetailGrid items={[
          ['Full name', e.name], ['Mobile number', e.phone], ['CNIC', <span key="c" className="mono">{e.cnic || '—'}</span>], ['App language', e.language],
          ['City', e.city], ['Area', e.area || '—'], ['Experience', years(e.experience)], ['Registered', e.joined],
          ['Account status', <Status key="s">{e.status}</Status>], ['Status note', e.statusNote || '—'],
        ]} />
        {deletion && <p className="card-note top-gap">Account deletion requested on {deletion.date}. <Link className="text-link" href="/electricians?tab=deletion-requests">Review request</Link></p>}
      </Card>
      <div>
        <Card title="Wallet summary" action={<button className="text-link" onClick={() => onTab('Wallet')}>View wallet</button>}>
          <DetailGrid items={[['Current balance', <b key="b">{rs(e.balance)}</b>], ['Lifetime earned', rs(e.lifetime)], ['Withdrawn', rs(paid)], ['Open withdrawals', open.length ? `${open.length} · ${rs(open.reduce((n, w) => n + w.amount, 0))}` : 'None']]} />
        </Card>
        <Card title="Activity summary" action={<button className="text-link" onClick={() => onTab('Scan History')}>View scans</button>}>
          <DetailGrid items={[['Reward scans', scans.length], ['Credited scans', scans.filter(s => s.status === 'Credited').length], ['Flagged scans', scans.filter(s => s.status !== 'Credited').length], ['Coil checks', d.coilChecks.filter(c => c.electricianId === e.id).length], ['Referrals made', d.referrals.filter(r => r.referrerId === e.id).length], ['Missions joined', d.missionParticipants.filter(p => p.electricianId === e.id).length]]} />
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
        <Table headers={['Request', 'Amount', 'Method', 'Requested', 'Status']} empty="No withdrawal requests.">
          {withdrawals.map(w => <tr key={w.id}><td><Link className="row-link mono" href={`/wallet/withdrawals/${w.id}`}>{w.id}</Link></td><td><b>{rs(w.amount)}</b></td><td>{w.method}</td><td>{w.date}</td><td><Status>{w.status}</Status></td></tr>)}
        </Table>
      </Card>
      <Card title="Wallet ledger" action={<span className="muted">Balance {rs(e.balance)}</span>}>
        <Table headers={['Date', 'Type', 'Reference', 'Note', 'Amount']} empty="No wallet transactions yet.">
          {ledger.map(t => <tr key={t.id}><td>{t.date}</td><td>{t.type}</td><td className="mono">{t.reference}</td><td className="wrap">{t.note || '—'}</td><td>{amount(t.amount)}</td></tr>)}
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
      <Card title="Reward scans">
        <Table headers={['Code', 'Method', 'Product', 'Date', 'Reward', 'Status']} empty="No reward scans yet.">
          {scans.map(s => <tr key={s.id}><td><Link className="row-link mono" href={`/coil-verification?tab=reward-scans&open=${s.id}`}>{s.code}</Link></td><td>{s.method}</td><td>{d.product(s.productId)?.name || '—'}</td><td>{s.date}</td><td>{s.status === 'Credited' ? rs(s.cash) : '—'}</td><td><Status>{s.status}</Status></td></tr>)}
        </Table>
      </Card>
      <Card title="Coil authenticity checks">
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
  const [f, set] = useForm<Row>(e ? { ...e, experience: e.experience ?? '' } : {});
  const [err, setErr] = useState('');
  if (!e) return <RecordNotFound what="electrician" back="/electricians" backLabel="Back to Electricians" />;
  const profile = `/electricians/${e.id}`;
  const save = () => {
    const problem = validateElectrician(f, d.electricians, e.id);
    if (problem) return setErr(problem);
    d.update('electricians', e.id, { ...f, name: f.name.trim(), phone: f.phone.trim(), cnic: String(f.cnic || '').trim(), area: String(f.area || '').trim(), experience: f.experience === '' ? '' : Number(f.experience) });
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
          <div><h3>Personal details</h3><p>Name and identity used for verification and payouts.</p></div>
          <div className="form-grid">
            {input('name', 'Full name')}
            {input('phone', 'Mobile number', { placeholder: '+92 3xx xxx xxxx' })}
            {input('cnic', 'CNIC', { placeholder: 'xxxxx-xxxxxxx-x' })}
          </div>
        </section>
        <section className="form-section">
          <div><h3>Location</h3><p>Used for leaderboards, dealer suggestions and reporting.</p></div>
          <div className="form-grid">
            <Field label="City"><select className="input" value={f.city} onChange={x => set('city', x.target.value)}><option value="">Select city</option>{[...new Set([...CITIES, e.city])].map(c => <option key={c}>{c}</option>)}</select></Field>
            {input('area', 'Area')}
          </div>
        </section>
        <section className="form-section">
          <div><h3>Professional & app</h3><p>Shown on the electrician’s app profile.</p></div>
          <div className="form-grid">
            {input('experience', 'Experience (years)', { type: 'number', min: 0, max: 60 })}
            <Field label="App language"><select className="input" value={f.language} onChange={x => set('language', x.target.value)}><option>Urdu</option><option>English</option></select></Field>
          </div>
        </section>
        <p className="card-note">Account status, verification and rank are managed from the profile actions and Rewards & Ranking.</p>
        {err && <p className="error-msg">{err}</p>}
        <div className="form-actions sticky-actions">
          <LinkBtn href={profile} variant="secondary">Cancel</LinkBtn>
          <Btn onClick={save}>Save Changes</Btn>
        </div>
      </Card>
    </>
  );
}
