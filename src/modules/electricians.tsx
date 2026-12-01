'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, Download, Eye, LockOpen, Pencil, Plus, X } from 'lucide-react';
import { CITIES, SPECIALIZATIONS } from '@/data/seed';
import { Row, usePortal } from '@/components/portal-provider';
import {
  Btn, Card, ConfirmDialog, Field, FilterSelect, Modal, PageHead, PersonCell, PersonLink, SearchBox,
  Status, Table, Tabs, Toolbar, matches, unique, useForm, useOpenRedirect, usePaged, useTab, useToast,
} from '@/components/ui';
import { downloadCsv, num, rs, today } from '@/lib/format';

const TABS = ['All Electricians', 'CNIC Verification', 'Locked Accounts', 'Deletion Requests'];
export { CITIES, SPECIALIZATIONS };

export const isLocked = (e: Row, max = 5) => Number(e.failedAttempts || 0) >= max || !!e.lockedUntil;
const normalPhone = (p: string) => String(p || '').replace(/[\s-]/g, '');

/** Shared validation for adding and editing electricians (same rules as the app's signup and profile forms). */
export function validateElectrician(f: Row, all: Row[], id?: string) {
  if (String(f.name || '').trim().length < 3) return 'Full name must be at least 3 characters.';
  if (!/^(03\d{9}|\+923\d{9}|3\d{9})$/.test(normalPhone(f.phone))) return 'Enter a Pakistani mobile number, e.g. 03001234567.';
  if (!f.city) return 'City is required.';
  const digits = (p: string) => String(p || '').replace(/\D/g, '').slice(-10);
  if (all.some(x => digits(x.phone) === digits(f.phone) && x.id !== id)) return 'Another electrician already uses this phone number.';
  if (f.experience !== '' && f.experience !== undefined && (isNaN(Number(f.experience)) || Number(f.experience) < 0 || Number(f.experience) > 50)) return 'Experience must be between 0 and 50 years.';
  if (f.cnic && !/^\d{5}-\d{7}-\d$/.test(String(f.cnic).trim())) return 'CNIC must look like 35202-1234567-1.';
  const rawCap = String(f.maxDiscount ?? '').trim();
  if (rawCap !== '' && (isNaN(Number(rawCap)) || Number(rawCap) < 0 || Number(rawCap) > 100)) return 'Max discount must be between 0 and 100%.';
  return null;
}

export default function Electricians() {
  const d = usePortal();
  const [tab, setTab] = useTab(TABS);
  const [adding, setAdding] = useState(false);
  useOpenRedirect('/electricians');
  const max = d.settings.security?.maxLoginAttempts || 5;
  return (
    <>
      <PageHead title="Electricians" sub="Accounts created in the app (phone + OTP signup): profiles, account status, lockouts, CNIC for prize winners and deletion requests."
        actions={<Btn icon={Plus} onClick={() => setAdding(true)}>Add electrician</Btn>} />
      <Tabs tabs={TABS} active={tab} onChange={setTab} counts={{ 'CNIC Verification': d.electricians.filter(e => e.cnicStatus === 'Pending').length, 'Locked Accounts': d.electricians.filter(e => isLocked(e, max)).length, 'Deletion Requests': d.deleteRequests.filter(r => r.status === 'Pending').length }} />
      {tab === 'All Electricians' && <AllElectricians />}
      {tab === 'CNIC Verification' && <CnicVerification />}
      {tab === 'Locked Accounts' && <LockedAccounts />}
      {tab === 'Deletion Requests' && <DeletionRequests />}
      {adding && <AddElectrician onClose={() => setAdding(false)} />}
    </>
  );
}

function AllElectricians() {
  const d = usePortal();
  const router = useRouter();
  const max = d.settings.security?.maxLoginAttempts || 5;
  const [q, setQ] = useState(''), [status, setStatus] = useState(''), [rank, setRank] = useState(''), [city, setCity] = useState(''), [spec, setSpec] = useState('');
  const rows = useMemo(() => d.electricians.filter(e => matches(e, q) && (!status || e.status === status) && (!rank || e.rank === rank) && (!city || e.city === city) && (!spec || e.specialization === spec)), [d.electricians, q, status, rank, city, spec]);
  const { shown, pager } = usePaged(rows, 8, [q, status, rank, city, spec]);
  const exportCsv = () => downloadCsv('electricians.csv', ['ID', 'Name', 'Phone', 'City', 'Area', 'Specialization', 'Experience', 'Referral code', 'Rank', 'XP', 'Verified scans', 'Available', 'Status'], rows.map(e => [e.id, e.name, e.phone, e.city, e.area, e.specialization, e.experience, e.referralCode, e.rank, e.xp, e.verifiedScans, e.balance, e.status]));
  return (
    <Card>
      <Toolbar>
        <SearchBox value={q} onChange={setQ} placeholder="Search name, phone, ID, referral code…" />
        <FilterSelect label="All statuses" value={status} onChange={setStatus} options={['Active', 'Inactive', 'Blocked', 'Deleted']} />
        <FilterSelect label="All ranks" value={rank} onChange={setRank} options={d.rankLevels.map(r => r.name)} />
        <FilterSelect label="All cities" value={city} onChange={setCity} options={unique(d.electricians, 'city')} />
        <FilterSelect label="All specializations" value={spec} onChange={setSpec} options={unique(d.electricians, 'specialization')} />
        <span className="toolbar-spacer" />
        <Btn variant="secondary" icon={Download} onClick={exportCsv}>Export</Btn>
      </Toolbar>
      <Table headers={['Electrician', 'City', 'Specialization', 'Rank', 'XP', 'Wallet', 'Status', '']}>
        {shown.map(e => (
          <tr key={e.id} className="clickable" onClick={() => router.push(`/electricians/${e.id}`)}>
            <td><PersonCell name={e.name} sub={`${e.id} · ${e.phone}`} /></td>
            <td>{e.city}<small className="subcell">{e.area}</small></td>
            <td>{e.specialization}<small className="subcell">{e.experience !== '' ? `${e.experience} yrs` : ''}</small></td>
            <td><span className="rank-pill">{e.rank}</span></td>
            <td>{num(e.xp)}</td><td><b>{rs(e.balance)}</b>{e.pending > 0 && <small className="subcell">+{rs(e.pending)} pending</small>}</td>
            <td><Status>{e.status}</Status>{isLocked(e, max) && <small className="subcell bad-text">Locked out</small>}</td>
            <td><div className="row-actions" onClick={x => x.stopPropagation()}>
              <Link href={`/electricians/${e.id}`} title="View profile" aria-label={`View ${e.name}`}><Eye size={15} /></Link>
              <Link href={`/electricians/${e.id}/edit`} title="Edit profile" aria-label={`Edit ${e.name}`}><Pencil size={15} /></Link>
            </div></td>
          </tr>
        ))}
      </Table>
      {pager}
    </Card>
  );
}

/** CNIC is not collected at signup. It is requested from campaign prize winners before physical prizes are delivered. */
function CnicVerification() {
  const d = usePortal(), toast = useToast();
  const [rejecting, setRejecting] = useState<Row | null>(null);
  const [status, setStatus] = useState('Pending');
  const winnerIds = new Set(d.campaigns.flatMap(c => c.winners.map((w: Row) => w.electricianId)));
  const rows = d.electricians.filter(e => (status ? e.cnicStatus === status : e.cnicStatus !== 'Not submitted' || winnerIds.has(e.id)));
  const verify = (e: Row) => { d.update('electricians', e.id, { cnicStatus: 'Verified' }); d.log(`Verified CNIC of ${e.name}`, 'user'); toast(`${e.name}'s CNIC verified`); };
  return (
    <Card>
      <p className="card-note">The app does not ask for CNIC at signup. Campaign prize winners provide it (by phone or WhatsApp) and you record and verify it here before physical prizes are delivered.</p>
      <Toolbar><FilterSelect label="All with CNIC or prizes" value={status} onChange={setStatus} options={['Pending', 'Verified', 'Rejected', 'Not submitted']} /></Toolbar>
      <Table headers={['Electrician', 'CNIC', 'City', 'Prize winner', 'Status', '']} empty="Nothing in this list.">
        {rows.map(e => (
          <tr key={e.id}>
            <td><PersonLink id={e.id} name={e.name} sub={`${e.id} · ${e.phone}`} /></td>
            <td className="mono">{e.cnic || '—'}</td><td>{e.city}</td><td>{winnerIds.has(e.id) ? 'Yes' : '—'}</td><td><Status>{e.cnicStatus}</Status>{e.cnicNote && <small className="subcell">{e.cnicNote}</small>}</td>
            <td>{e.cnicStatus === 'Pending' && <div className="row-actions"><Btn small icon={Check} onClick={() => verify(e)}>Verify</Btn><Btn small variant="secondary" icon={X} onClick={() => setRejecting(e)}>Reject</Btn></div>}
              {e.cnicStatus === 'Not submitted' && <Link className="text-link" href={`/electricians/${e.id}/edit`}>Add CNIC</Link>}</td>
          </tr>
        ))}
      </Table>
      {rejecting && <ConfirmDialog title={`Reject ${rejecting.name}'s CNIC?`} message="Physical prizes stay on hold until a valid CNIC is verified." confirmLabel="Reject" danger noteLabel="Reason" noteRequired
        onConfirm={note => { d.update('electricians', rejecting.id, { cnicStatus: 'Rejected', cnicNote: note }); d.log(`Rejected CNIC of ${rejecting.name}`, 'user'); toast('CNIC rejected'); }}
        onClose={() => setRejecting(null)} />}
    </Card>
  );
}

/** Accounts locked by the app after too many wrong passwords. */
function LockedAccounts() {
  const d = usePortal(), toast = useToast();
  const sec = d.settings.security || { maxLoginAttempts: 5, lockoutMinutes: 5 };
  const rows = d.electricians.filter(e => isLocked(e, sec.maxLoginAttempts));
  const unlock = (e: Row) => { d.update('electricians', e.id, { failedAttempts: 0, lockedUntil: '' }); d.log(`Unlocked ${e.name}`, 'user'); toast(`${e.name} unlocked`); };
  return (
    <Card>
      <p className="card-note">The app locks an account for {sec.lockoutMinutes} minutes after {sec.maxLoginAttempts} wrong passwords. Unlock it here if the electrician calls the helpline. They can reset their password with “Forgot Password?” (OTP).</p>
      <Table headers={['Electrician', 'Phone', 'Failed attempts', 'Locked until', '']} empty="No locked accounts.">
        {rows.map(e => (
          <tr key={e.id}>
            <td><PersonLink id={e.id} name={e.name} sub={e.id} /></td><td className="mono">{e.phone}</td><td>{e.failedAttempts}</td><td>{e.lockedUntil || '—'}</td>
            <td><Btn small icon={LockOpen} onClick={() => unlock(e)}>Unlock</Btn></td>
          </tr>
        ))}
      </Table>
    </Card>
  );
}

function DeletionRequests() {
  const d = usePortal(), toast = useToast();
  const [status, setStatus] = useState('');
  const [action, setAction] = useState<{ r: Row; kind: 'Approve' | 'Reject' } | null>(null);
  const rows = d.deleteRequests.filter(r => !status || r.status === status);
  const act = (r: Row, kind: 'Approve' | 'Reject', note: string) => {
    const e = d.person(r.electricianId);
    d.update('deleteRequests', r.id, { status: kind === 'Approve' ? 'Approved' : 'Rejected', note });
    if (kind === 'Approve') d.update('electricians', r.electricianId, { status: 'Deleted', deletedOn: today(), leaderboardHidden: true });
    d.log(`${kind === 'Approve' ? 'Approved' : 'Rejected'} deletion request for ${e?.name || r.electricianId}`, 'user');
    toast(`Deletion request ${kind === 'Approve' ? 'approved' : 'rejected'}`);
  };
  const open = action && d.person(action.r.electricianId);
  const openWithdrawals = action ? d.withdrawals.filter(w => w.electricianId === action.r.electricianId && !['Paid', 'Rejected'].includes(w.status)).length : 0;
  return (
    <Card>
      <p className="card-note">Sent from Profile → Delete Account Request in the app. Settle the wallet and any open withdrawals before approving.</p>
      <Toolbar><FilterSelect label="All statuses" value={status} onChange={setStatus} options={['Pending', 'Approved', 'Rejected']} /></Toolbar>
      <Table headers={['Request', 'Electrician', 'Available balance', 'Reason', 'Requested', 'Status', '']}>
        {rows.map(r => {
          const e = d.person(r.electricianId);
          return (
            <tr key={r.id}>
              <td className="mono">{r.id}</td>
              <td><PersonLink id={r.electricianId} name={e?.name || r.electricianId} sub={e?.phone} /></td>
              <td>{rs(e?.balance || 0)}</td><td>{r.reason}{r.note && <small className="subcell">{r.note}</small>}</td><td>{r.date}</td><td><Status>{r.status}</Status></td>
              <td>{r.status === 'Pending' && <div className="row-actions"><Btn small onClick={() => setAction({ r, kind: 'Approve' })}>Approve</Btn><Btn small variant="secondary" onClick={() => setAction({ r, kind: 'Reject' })}>Reject</Btn></div>}</td>
            </tr>
          );
        })}
      </Table>
      {action && <ConfirmDialog title={`${action.kind} deletion request?`}
        message={action.kind === 'Approve' ? `The account will be deleted and removed from the leaderboard.${open && open.balance > 0 ? ` ${open.name} still has ${rs(open.balance)} in the wallet.` : ''}${openWithdrawals ? ` There ${openWithdrawals === 1 ? 'is 1 open withdrawal' : `are ${openWithdrawals} open withdrawals`}.` : ''}` : 'The electrician keeps their account.'}
        confirmLabel={action.kind} danger={action.kind === 'Approve'} noteLabel="Admin note" noteRequired={action.kind === 'Reject'}
        onConfirm={note => act(action.r, action.kind, note)} onClose={() => setAction(null)} />}
    </Card>
  );
}

/** Admin-created account (normally electricians sign up in the app). */
function AddElectrician({ onClose }: { onClose: () => void }) {
  const d = usePortal(), toast = useToast(), router = useRouter();
  const defaultCap = d.settings.calculator?.defaultMaxDiscount ?? 15;
  const [f, set] = useForm<Row>({ name: '', phone: '', city: '', area: '', experience: '', specialization: SPECIALIZATIONS[0], maxDiscount: '' });
  const [err, setErr] = useState('');
  const save = () => {
    const problem = validateElectrician(f, d.electricians);
    if (problem) return setErr(problem);
    const id = d.nextId('U');
    const name = f.name.trim();
    d.add('electricians', {
      ...f, name, phone: normalPhone(f.phone), experience: f.experience === '' ? '' : Number(f.experience), id,
      referralCode: `USTAAD-${name.replace(/[^A-Za-z]/g, '').slice(0, 1).toUpperCase()}${id.slice(-3)}`, referredBy: '',
      rank: d.rankLevels.slice().sort((a, b) => a.minXp - b.minXp)[0]?.name || 'Starter', xp: 0, balance: 0, pending: 0, lifetime: 0, verifiedScans: 0,
      status: 'Active', cnic: '', cnicStatus: 'Not submitted', joined: today(), failedAttempts: 0, lockedUntil: '',
      maxDiscount: String(f.maxDiscount ?? '').trim() === '' ? '' : Number(f.maxDiscount), leaderboardHidden: false,
    });
    d.log(`Added electrician ${name}`, 'user'); toast(`${name} added`);
    onClose();
    router.push(`/electricians/${id}`);
  };
  return (
    <Modal title="Add electrician" sub="Electricians normally sign up in the app. The electrician sets a password with “Forgot Password?” using OTP on this number." onClose={onClose}
      footer={<><Btn variant="secondary" onClick={onClose}>Cancel</Btn><Btn onClick={save}>Add electrician</Btn></>}>
      <div className="form-grid">
        <Field label="Full name"><input className="input" value={f.name} onChange={x => set('name', x.target.value)} /></Field>
        <Field label="Mobile number"><input className="input" value={f.phone} placeholder="03XXXXXXXXX" onChange={x => set('phone', x.target.value)} /></Field>
        <Field label="City"><select className="input" value={f.city} onChange={x => set('city', x.target.value)}><option value="">Select city</option>{CITIES.map(c => <option key={c}>{c}</option>)}</select></Field>
        <Field label="Work area (optional)"><input className="input" value={f.area} onChange={x => set('area', x.target.value)} /></Field>
        <Field label="Years of experience"><input className="input" type="number" min={0} max={50} value={f.experience} onChange={x => set('experience', x.target.value)} /></Field>
        <Field label="Specialization"><select className="input" value={f.specialization} onChange={x => set('specialization', x.target.value)}>{SPECIALIZATIONS.map(s => <option key={s}>{s}</option>)}</select></Field>
        <Field label="Max Quotation Builder discount (%)" hint={`Leave empty to use default (${defaultCap}%). Respected by the app’s Quotation Builder.`} full><input className="input" type="number" min={0} max={100} placeholder={String(defaultCap)} value={f.maxDiscount ?? ''} onChange={x => { set('maxDiscount', x.target.value); setErr(''); }} /></Field>
      </div>
      {err && <p className="error-msg">{err}</p>}
    </Modal>
  );
}
