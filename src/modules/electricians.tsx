'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, Download, Eye, Pencil, Plus, X } from 'lucide-react';
import { Row, usePortal } from '@/components/portal-provider';
import {
  Btn, Card, ConfirmDialog, Field, FilterSelect, Modal, PageHead, PersonCell, PersonLink, SearchBox,
  Status, Table, Tabs, Toolbar, matches, unique, useForm, useOpenRedirect, usePaged, useTab, useToast,
} from '@/components/ui';
import { downloadCsv, num, rs, today } from '@/lib/format';

const TABS = ['All Electricians', 'Pending Verification', 'Deletion Requests'];
export const CITIES = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Gujranwala', 'Peshawar', 'Quetta', 'Sialkot'];

/** Shared validation for adding and editing electricians. Returns an error message or null. */
export function validateElectrician(f: Row, all: Row[], id?: string) {
  if (!String(f.name || '').trim() || !String(f.phone || '').trim() || !f.city) return 'Name, phone and city are required.';
  const digits = (p: string) => String(p || '').replace(/\D/g, '');
  if (all.some(x => digits(x.phone) === digits(f.phone) && x.id !== id)) return 'Another electrician already uses this phone number.';
  if (f.experience !== '' && f.experience !== undefined && (isNaN(Number(f.experience)) || Number(f.experience) < 0 || Number(f.experience) > 60)) return 'Experience must be between 0 and 60 years.';
  return null;
}

export default function Electricians() {
  const d = usePortal();
  const [tab, setTab] = useTab(TABS);
  const [adding, setAdding] = useState(false);
  useOpenRedirect('/electricians');
  const pendingCount = d.electricians.filter(e => e.verification === 'Pending').length;
  const deleteCount = d.deleteRequests.filter(r => r.status === 'Pending').length;

  return (
    <>
      <PageHead title="Electricians" sub="Registered UCIL Ustaad users — profiles, verification, wallet and activity."
        actions={<Btn icon={Plus} onClick={() => setAdding(true)}>Add electrician</Btn>} />
      <Tabs tabs={TABS} active={tab} onChange={setTab} counts={{ 'Pending Verification': pendingCount, 'Deletion Requests': deleteCount }} />
      {tab === 'All Electricians' && <AllElectricians />}
      {tab === 'Pending Verification' && <PendingVerification />}
      {tab === 'Deletion Requests' && <DeletionRequests />}
      {adding && <AddElectrician onClose={() => setAdding(false)} />}
    </>
  );
}

function AllElectricians() {
  const d = usePortal();
  const router = useRouter();
  const [q, setQ] = useState(''), [status, setStatus] = useState(''), [rank, setRank] = useState(''), [city, setCity] = useState('');
  const rows = useMemo(() => d.electricians.filter(e => e.verification !== 'Pending' && matches(e, q) && (!status || e.status === status) && (!rank || e.rank === rank) && (!city || e.city === city)), [d.electricians, q, status, rank, city]);
  const { shown, pager } = usePaged(rows, 8, [q, status, rank, city]);
  const exportCsv = () => downloadCsv('electricians.csv', ['ID', 'Name', 'Phone', 'City', 'Rank', 'XP', 'Balance', 'Status'], rows.map(e => [e.id, e.name, e.phone, e.city, e.rank, e.xp, e.balance, e.status]));
  return (
    <Card>
      <Toolbar>
        <SearchBox value={q} onChange={setQ} placeholder="Search name, phone, ID…" />
        <FilterSelect label="All statuses" value={status} onChange={setStatus} options={['Active', 'Inactive', 'Blocked']} />
        <FilterSelect label="All ranks" value={rank} onChange={setRank} options={d.rankLevels.map(r => r.name)} />
        <FilterSelect label="All cities" value={city} onChange={setCity} options={unique(d.electricians, 'city')} />
        <span className="toolbar-spacer" />
        <Btn variant="secondary" icon={Download} onClick={exportCsv}>Export</Btn>
      </Toolbar>
      <Table headers={['Electrician', 'City', 'Rank', 'XP', 'Wallet', 'Joined', 'Status', '']}>
        {shown.map(e => (
          <tr key={e.id} className="clickable" onClick={() => router.push(`/electricians/${e.id}`)}>
            <td><PersonCell name={e.name} sub={`${e.id} · ${e.phone}`} /></td>
            <td>{e.city}<small className="subcell">{e.area}</small></td>
            <td><span className="rank-pill">{e.rank}</span></td>
            <td>{num(e.xp)}</td><td><b>{rs(e.balance)}</b></td><td>{e.joined}</td><td><Status>{e.status}</Status></td>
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

function PendingVerification() {
  const d = usePortal(), toast = useToast();
  const [rejecting, setRejecting] = useState<Row | null>(null);
  const rows = d.electricians.filter(e => e.verification === 'Pending');
  const approve = (e: Row) => { d.update('electricians', e.id, { verification: 'Verified', status: 'Active' }); d.log(`Verified electrician ${e.name}`, 'user'); toast(`${e.name} verified and activated`); };
  return (
    <Card>
      <p className="card-note">New sign-ups whose CNIC and phone need checking before they can redeem rewards or withdraw.</p>
      <Table headers={['Electrician', 'CNIC', 'City', 'Registered', '']} empty="No electricians are waiting for verification.">
        {rows.map(e => (
          <tr key={e.id}>
            <td><PersonLink id={e.id} name={e.name} sub={`${e.id} · ${e.phone}`} /></td>
            <td className="mono">{e.cnic}</td><td>{e.city}</td><td>{e.joined}</td>
            <td><div className="row-actions"><Btn small icon={Check} onClick={() => approve(e)}>Verify</Btn><Btn small variant="secondary" icon={X} onClick={() => setRejecting(e)}>Reject</Btn></div></td>
          </tr>
        ))}
      </Table>
      {rejecting && <ConfirmDialog title={`Reject ${rejecting.name}?`} message="The app shows the electrician that verification failed, and they can re-submit documents." confirmLabel="Reject" danger noteLabel="Reason" noteRequired
        onConfirm={note => { d.update('electricians', rejecting.id, { verification: 'Rejected', status: 'Inactive', verificationNote: note }); d.log(`Rejected verification for ${rejecting.name}`, 'user'); toast('Verification rejected'); }}
        onClose={() => setRejecting(null)} />}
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
    if (kind === 'Approve') d.update('electricians', r.electricianId, { status: 'Inactive', deletionScheduled: today() });
    d.log(`${kind === 'Approve' ? 'Approved' : 'Rejected'} deletion request for ${e?.name || r.electricianId}`, 'user');
    toast(`Deletion request ${kind === 'Approve' ? 'approved' : 'rejected'}`);
  };
  return (
    <Card>
      <Toolbar><FilterSelect label="All statuses" value={status} onChange={setStatus} options={['Pending', 'Approved', 'Rejected']} /></Toolbar>
      <Table headers={['Request', 'Electrician', 'Wallet balance', 'Reason', 'Requested', 'Status', '']}>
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
        message={action.kind === 'Approve' ? 'The account will be deactivated and scheduled for deletion. Settle any remaining wallet balance first.' : 'The electrician keeps their account and will be informed.'}
        confirmLabel={action.kind} danger={action.kind === 'Approve'} noteLabel="Admin note" noteRequired={action.kind === 'Reject'}
        onConfirm={note => act(action.r, action.kind, note)} onClose={() => setAction(null)} />}
    </Card>
  );
}

/** Quick-create modal. Full editing happens on the profile's edit page. */
function AddElectrician({ onClose }: { onClose: () => void }) {
  const d = usePortal(), toast = useToast(), router = useRouter();
  const [f, set] = useForm<Row>({ name: '', phone: '', cnic: '', city: '', area: '', experience: '', language: 'Urdu', status: 'Active' });
  const [err, setErr] = useState('');
  const save = () => {
    const problem = validateElectrician(f, d.electricians);
    if (problem) return setErr(problem);
    const id = `U-${10503 + d.electricians.length}`;
    d.add('electricians', { ...f, name: f.name.trim(), phone: f.phone.trim(), experience: f.experience === '' ? '' : Number(f.experience), id, rank: 'Starter', xp: 0, balance: 0, lifetime: 0, verification: 'Verified', joined: today() });
    d.log(`Added electrician ${f.name.trim()}`, 'user'); toast(`${f.name.trim()} added`);
    onClose();
    router.push(`/electricians/${id}`);
  };
  return (
    <Modal title="Add electrician" sub="Admin-created accounts are marked verified." onClose={onClose}
      footer={<><Btn variant="secondary" onClick={onClose}>Cancel</Btn><Btn onClick={save}>Add electrician</Btn></>}>
      <div className="form-grid">
        <Field label="Full name"><input className="input" value={f.name} onChange={x => set('name', x.target.value)} /></Field>
        <Field label="Mobile number"><input className="input" value={f.phone} placeholder="+92 3xx xxx xxxx" onChange={x => set('phone', x.target.value)} /></Field>
        <Field label="CNIC"><input className="input" value={f.cnic} placeholder="xxxxx-xxxxxxx-x" onChange={x => set('cnic', x.target.value)} /></Field>
        <Field label="City"><select className="input" value={f.city} onChange={x => set('city', x.target.value)}><option value="">Select city</option>{CITIES.map(c => <option key={c}>{c}</option>)}</select></Field>
        <Field label="Area"><input className="input" value={f.area} onChange={x => set('area', x.target.value)} /></Field>
        <Field label="Experience (years)"><input className="input" type="number" min={0} value={f.experience} onChange={x => set('experience', x.target.value)} /></Field>
      </div>
      {err && <p className="error-msg">{err}</p>}
    </Modal>
  );
}
